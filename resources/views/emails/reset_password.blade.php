<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: system-ui, sans-serif; background: #f9fafb; margin: 0; padding: 40px 20px; }
        .card { max-width: 520px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .logo { width: 48px; height: 48px; background: #16a34a; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 18px; margin-bottom: 24px; }
        h1 { font-size: 22px; color: #111827; margin-bottom: 8px; }
        p  { color: #6b7280; font-size: 15px; line-height: 1.6; margin-bottom: 16px; }
        .btn { display: inline-block; background: #16a34a; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 16px 0; }
        .note { font-size: 13px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 20px; margin-top: 24px; }
        .url  { font-size: 12px; color: #9ca3af; word-break: break-all; }
    </style>
</head>
<body>
    <div class="card">
        <div class="logo">AC</div>
        <h1>Réinitialisation de mot de passe</h1>
        <p>Bonjour,</p>
        <p>Vous avez demandé à réinitialiser le mot de passe de votre compte <strong>AgriConnect Togo</strong>.</p>
        <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>

        <a href="{{ $resetUrl }}" class="btn">Réinitialiser mon mot de passe</a>

        <p>Ce lien est valable pendant <strong>60 minutes</strong>.</p>
        <p>Si vous n'avez pas demandé cette réinitialisation, ignorez simplement cet email.</p>

        <div class="note">
            <p>Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
            <p class="url">{{ $resetUrl }}</p>
        </div>
    </div>
</body>
</html>