<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Message;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\NotificationController;

class MessageController extends Controller
{
    /**
     * Liste des conversations de l'utilisateur connecté
     */
    public function index()
    {
        $userId = Auth::id();

        // Récupérer tous les utilisateurs avec qui on a échangé
        $conversations = Message::where('expediteur_id', $userId)
            ->orWhere('destinataire_id', $userId)
            ->with(['expediteur:id,nom,prenom,role', 'destinataire:id,nom,prenom,role'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->groupBy(function ($msg) use ($userId) {
                return $msg->expediteur_id == $userId
                    ? $msg->destinataire_id
                    : $msg->expediteur_id;
            })
            ->map(function ($messages, $interlocuteurId) use ($userId) {
                $dernierMessage = $messages->first();
                $interlocuteur  = $dernierMessage->expediteur_id == $userId
                    ? $dernierMessage->destinataire
                    : $dernierMessage->expediteur;
                $nonLus = $messages->where('destinataire_id', $userId)->where('lu', false)->count();

                return [
                    'interlocuteur_id'  => $interlocuteurId,
                    'interlocuteur'     => $interlocuteur,
                    'dernier_message'   => $dernierMessage->contenu,
                    'date'              => $dernierMessage->created_at,
                    'non_lus'           => $nonLus,
                ];
            })
            ->values();

        return response()->json($conversations);
    }

    /**
     * Conversation avec un utilisateur spécifique
     */
    public function conversation($userId)
    {
        $myId = Auth::id();

        // Marquer les messages reçus comme lus
        Message::where('expediteur_id', $userId)
            ->where('destinataire_id', $myId)
            ->where('lu', false)
            ->update(['lu' => true]);

        $messages = Message::where(function ($q) use ($myId, $userId) {
                $q->where('expediteur_id', $myId)->where('destinataire_id', $userId);
            })
            ->orWhere(function ($q) use ($myId, $userId) {
                $q->where('expediteur_id', $userId)->where('destinataire_id', $myId);
            })
            ->with(['expediteur:id,nom,prenom,role'])
            ->orderBy('created_at', 'asc')
            ->get();

        $interlocuteur = Utilisateur::select('id', 'nom', 'prenom', 'role', 'localisation')
            ->findOrFail($userId);

        return response()->json([
            'messages'      => $messages,
            'interlocuteur' => $interlocuteur,
        ]);
    }

    /**
     * Envoyer un message
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'destinataire_id' => 'required|exists:utilisateurs,id',
            'contenu'         => 'required|string|max:1000',
        ]);

        // Empêcher d'envoyer un message à soi-même
        if ($validated['destinataire_id'] == Auth::id()) {
            return response()->json(['message' => 'Vous ne pouvez pas vous envoyer un message.'], 400);
        }

        $message = Message::create([
            'expediteur_id'   => Auth::id(),
            'destinataire_id' => $validated['destinataire_id'],
            'contenu'         => $validated['contenu'],
            'lu'              => false,
            'date'            => now(),
        ]);

        // ✅ Notification in-app au destinataire
        try {
            $expediteur = Auth::user();
            NotificationController::creer(
                $validated['destinataire_id'],
                '💬 Nouveau message',
                $expediteur->prenom . ' ' . $expediteur->nom . ' vous a envoyé un message.',
                'commande_recue', // on réutilise un type existant
                $message->id
            );
        } catch (\Exception $e) {}

        return response()->json([
            'message' => 'Message envoyé',
            'data'    => $message->load('expediteur:id,nom,prenom,role'),
        ], 201);
    }

    /**
     * Supprimer un message
     */
    public function destroy($id)
    {
        $message = Message::where('expediteur_id', Auth::id())
            ->findOrFail($id);
        $message->delete();

        return response()->json(['message' => 'Message supprimé']);
    }

    /**
     * Nombre de messages non lus
     */
    public function nonLus()
    {
        $count = Message::where('destinataire_id', Auth::id())
            ->where('lu', false)
            ->count();

        return response()->json(['non_lus' => $count]);
    }
}