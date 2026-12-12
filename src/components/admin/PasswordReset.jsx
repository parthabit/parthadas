import { useState } from "react";
import { KeyRound } from "lucide-react";

export default function PasswordReset({ onUpdatePassword, onCancel }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const { error: updateError } = await onUpdatePassword(password);
    if (updateError) setError(updateError.message);
    else setUpdated(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-16">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm hairline rounded-xl p-6 surface space-y-4"
      >
        <div>
          <p className="font-mono text-[11px] text-signal-400 mb-1">/admin</p>
          <h1 className="font-display font-semibold text-xl text-paper-50">
            {updated ? "Password updated" : "Choose a new password"}
          </h1>
        </div>
        {updated ? (
          <>
            <p className="text-sm text-signal-400">
              Your new password is now active.
            </p>
            <button
              type="button"
              onClick={onCancel}
              className="w-full rounded-lg bg-signal-500 px-5 py-2.5 text-sm font-medium text-ink-950"
            >
              Done
            </button>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="new-password" className="font-mono text-[11px] text-fog-400 block mb-1.5">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-ink-800/60 hairline px-3.5 py-2.5 text-sm text-paper-50"
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="font-mono text-[11px] text-fog-400 block mb-1.5">
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                className="w-full rounded-lg bg-ink-800/60 hairline px-3.5 py-2.5 text-sm text-paper-50"
              />
            </div>
            {error && <p className="font-mono text-[12px] text-warn-500">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-signal-500 px-5 py-2.5 text-sm font-medium text-ink-950 hover:bg-signal-400 transition-colors disabled:opacity-60"
            >
              <KeyRound size={14} /> {loading ? "Saving…" : "Update password"}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full text-center text-xs text-fog-400 hover:text-signal-400"
            >
              Cancel
            </button>
          </>
        )}
      </form>
    </div>
  );
}
