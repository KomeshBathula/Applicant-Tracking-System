import { useId } from 'react';

export default function SignInFields({ identifier, password, onIdentifierChange, onPasswordChange, onSubmit, loading, error, notice, submitLabel = 'Sign in' }) {
    const id = useId();
    return (
        <form onSubmit={onSubmit} noValidate aria-busy={loading}>
            {notice && <div className="alert alert-warning" role="status">{notice}</div>}
            {error && <div id={`${id}-error`} className="alert alert-danger" role="alert">{error}</div>}
            <div className="form-group">
                <label className="form-label" htmlFor={`${id}-identifier`}>Email address or username</label>
                <input id={`${id}-identifier`} autoComplete="username" className="form-control" placeholder="Email or username" value={identifier} onChange={event => onIdentifierChange(event.target.value)} required aria-describedby={error ? `${id}-error` : undefined} />
            </div>
            <div className="form-group">
                <label className="form-label" htmlFor={`${id}-password`}>Password</label>
                <input id={`${id}-password`} type="password" autoComplete="current-password" className="form-control" placeholder="Your password" value={password} onChange={event => onPasswordChange(event.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? (
                    <span className="sign-in-loading-state" role="status">
                        <span className="sign-in-spinner" aria-hidden="true" />
                        <span>Signing you in…</span>
                    </span>
                ) : submitLabel}
            </button>
        </form>
    );
}
