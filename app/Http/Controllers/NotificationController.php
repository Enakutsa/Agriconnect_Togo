<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Notification;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * ✅ Récupérer toutes les notifications de l'utilisateur connecté
     */
    public function index()
    {
        $notifications = Notification::where('utilisateur_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->take(30)
            ->get();

        $nbNonLues = Notification::where('utilisateur_id', Auth::id())
            ->where('lu', false)
            ->count();

        return response()->json([
            'notifications' => $notifications,
            'nb_non_lues'   => $nbNonLues,
        ]);
    }

    /**
     * ✅ Marquer une notification comme lue
     */
    public function markAsRead($id)
    {
        $notification = Notification::where('id', $id)
            ->where('utilisateur_id', Auth::id())
            ->firstOrFail();

        $notification->update(['lu' => true]);

        return response()->json(['message' => 'Notification marquée comme lue']);
    }

    /**
     * ✅ Marquer toutes les notifications comme lues
     */
    public function markAllAsRead()
    {
        Notification::where('utilisateur_id', Auth::id())
            ->where('lu', false)
            ->update(['lu' => true]);

        return response()->json(['message' => 'Toutes les notifications sont lues']);
    }

    /**
     * ✅ Méthode statique pour créer une notification (appelée depuis les autres controllers)
     */
    public static function creer($utilisateurId, $titre, $message, $type, $referenceId = null)
    {
        return Notification::create([
            'utilisateur_id' => $utilisateurId,
            'titre'          => $titre,
            'message'        => $message,
            'type'           => $type,
            'reference_id'   => $referenceId,
            'lu'             => false,
            'date'           => now(),
        ]);
    }
}