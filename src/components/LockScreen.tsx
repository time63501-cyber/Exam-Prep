import React, { useState } from 'react';
import { Lock, KeyRound, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { sounds } from '../utils/sound';

interface LockScreenProps {
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Correct secret passcode - strictly unrevealed in text
  const SECRET_PIN = '2004';

  const handleKeyClick = (digit: string) => {
    sounds.playClick();
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError(false);
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    sounds.playClick();
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const verifyPin = (inputPin: string) => {
    if (inputPin === SECRET_PIN) {
      sounds.playSuccess();
      onUnlock();
    } else {
      sounds.playWrong();
      setError(true);
      setAttempts((prev) => prev + 1);
      setTimeout(() => {
        setPin('');
      }, 500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyPin(pin);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131F24] flex items-center justify-center p-4 selection:bg-[#1CB0F6] selection:text-white">
      <div className="w-full max-w-md bg-white border-4 border-[#E5E5E5] p-8 rounded-3xl shadow-[0_8px_0_0_#00000020] text-center space-y-6">
        {/* Lock Icon */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#FFF8D6] border-4 border-[#FFD900] text-[#FF9600] flex items-center justify-center shadow-[0_4px_0_0_#D4B500]">
          <Lock className="w-8 h-8 stroke-[2.5]" />
        </div>

        <div>
          <h1 className="text-2xl font-black text-[#4B4B4B] tracking-tight">CA Inter Prep Vault Locked</h1>
          <p className="text-xs font-bold text-[#777] mt-1">
            Enter 4-digit security PIN to access question banks and study engine
          </p>
        </div>

        {/* PIN Display Dots */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center gap-4 py-2">
            {[0, 1, 2, 3].map((idx) => {
              const isFilled = pin.length > idx;
              return (
                <div
                  key={idx}
                  className={`w-12 h-14 rounded-2xl border-4 transition-all duration-200 flex items-center justify-center font-black text-2xl ${
                    error
                      ? 'border-[#FF4B4B] bg-[#FFDADC] text-[#FF4B4B] animate-bounce'
                      : isFilled
                      ? 'border-[#1CB0F6] bg-[#E5F6FF] text-[#1CB0F6] shadow-[0_3px_0_0_#0096D6]'
                      : 'border-[#E5E5E5] bg-[#FAFAFA] text-transparent'
                  }`}
                >
                  {isFilled ? '•' : ''}
                </div>
              );
            })}
          </div>

          {error && (
            <div className="bg-[#FFDADC] border-2 border-[#FF4B4B] text-[#FF4B4B] text-xs font-bold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Incorrect PIN passcode. Please try again.</span>
            </div>
          )}

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKeyClick(digit)}
                className="bg-[#FAFAFA] hover:bg-[#F0F0F0] active:translate-y-1 border-2 border-[#E5E5E5] text-[#4B4B4B] font-black text-xl py-3.5 rounded-2xl shadow-[0_3px_0_0_#E5E5E5] transition cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              className="bg-[#FFF8D6] hover:bg-[#FFE082] border-2 border-[#FFD900] text-[#FF9600] font-black text-xs uppercase py-3.5 rounded-2xl shadow-[0_3px_0_0_#D4B500] transition cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleKeyClick('0')}
              className="bg-[#FAFAFA] hover:bg-[#F0F0F0] active:translate-y-1 border-2 border-[#E5E5E5] text-[#4B4B4B] font-black text-xl py-3.5 rounded-2xl shadow-[0_3px_0_0_#E5E5E5] transition cursor-pointer"
            >
              0
            </button>
            <button
              type="submit"
              className="bg-[#58CC02] hover:brightness-110 border-2 border-[#46A302] text-white font-black text-xs uppercase py-3.5 rounded-2xl shadow-[0_3px_0_0_#46A302] transition cursor-pointer flex items-center justify-center gap-1"
            >
              <span>Unlock</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="text-[11px] font-bold text-[#AFAFAF] flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#58CC02]" />
          <span>Local Vault Encrypted Access</span>
        </div>
      </div>
    </div>
  );
};
