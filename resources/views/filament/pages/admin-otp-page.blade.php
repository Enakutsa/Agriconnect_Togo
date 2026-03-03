<x-filament-panels::page>
    <div class="max-w-md mx-auto mt-10">
        <x-filament::section>

            {{-- Header --}}
            <div class="text-center mb-8">
                <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-500/20 mb-4">
                    <span style="font-size:28px;">🔐</span>
                </div>
                <h2 class="text-2xl font-bold text-gray-900 dark:text-white"></h2>
                <p class="text-gray-500 dark:text-gray-400 text-sm mt-2">
                    Un code de vérification à 6 chiffres a été envoyé<br>à votre adresse email.
                </p>
            </div>

            <div class="space-y-4">

                {{-- Champ OTP --}}
                <div>
                    <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 text-center">
                        Code de vérification
                    </label>
                    <input
                        type="number"
                        wire:model.live="otp"
                        maxlength="6"
                        autofocus
                        style="
                            width: 100%;
                            padding: 14px;
                            border: 2px solid #4b5563;
                            border-radius: 12px;
                            background: #111827;
                            color: white;
                            font-size: 28px;
                            font-weight: bold;
                            text-align: center;
                            letter-spacing: 12px;
                            outline: none;
                            transition: border-color 0.2s;
                        "
                        onfocus="this.style.borderColor='#f97316'"
                        onblur="this.style.borderColor='#4b5563'"
                    />
                </div>

                {{-- Bouton Vérifier --}}
                <x-filament::button
                    wire:click="verify"
                    color="primary"
                    size="lg"
                    style="width:100%; margin-top:8px;"
                >
                    Vérifier le code
                </x-filament::button>

                {{-- Séparateur --}}
                <div class="flex items-center gap-3 my-2">
                    <div class="flex-1 h-px bg-gray-700"></div>
                    <span class="text-xs text-gray-500">Vous n'avez pas reçu le code ?</span>
                    <div class="flex-1 h-px bg-gray-700"></div>
                </div>

                {{-- Bouton Renvoyer --}}
                <x-filament::button
                    wire:click="resend"
                    color="gray"
                    size="lg"
                    style="width:100%;"
                >
                    🔄 Renvoyer le code
                </x-filament::button>

            </div>

        </x-filament::section>
    </div>
</x-filament-panels::page>