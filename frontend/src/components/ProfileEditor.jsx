import React, { useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const ProfileEditor = () => {
    const { user, updateProfile } = useContext(AuthContext);
    const [editing, setEditing] = useState(false);
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const submitLockRef = useRef(false);

    useEffect(() => {
        setFullName(user?.fullName || '');
        setUsername(user?.username || '');
        setEmail(user?.email || '');
    }, [user]);

    const startEditing = () => {
        setError('');
        setSuccess('');
        setFullName(user?.fullName || '');
        setUsername(user?.username || '');
        setEmail(user?.email || '');
        setEditing(true);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitLockRef.current) return;

        const usernameChanged = username.trim().toLowerCase() !== (user?.username || '').toLowerCase();
        submitLockRef.current = true;
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const result = await updateProfile({
                fullName: fullName.trim(),
                username: username.trim(),
                email: email.trim()
            });

            if (result.success) {
                setEditing(false);
                setSuccess(usernameChanged
                    ? 'Username is available. Profile details saved.'
                    : 'Profile details saved.');
            } else {
                setError(result.message);
            }
        } finally {
            submitLockRef.current = false;
            setSaving(false);
        }
    };

    if (!editing) {
        return (
            <div className="profile-editor-toolbar">
                {success && <span className="profile-editor-success" role="status">{success}</span>}
                <button type="button" className="btn btn-secondary btn-sm" onClick={startEditing}>
                    Edit personal details
                </button>
            </div>
        );
    }

    return (
        <form className="profile-editor" onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <div className="profile-editor-fields">
                <div className="form-group">
                    <label className="form-label" htmlFor="profile-full-name">Full name</label>
                    <input
                        id="profile-full-name"
                        className="form-control"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        maxLength={100}
                        autoComplete="name"
                        required
                    />
                </div>
                <div className="form-group">
                    <label className="form-label" htmlFor="profile-username">Username</label>
                    <input
                        id="profile-username"
                        className="form-control"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        pattern="[A-Za-z0-9._]{3,30}"
                        minLength={3}
                        maxLength={30}
                        autoComplete="username"
                        required
                    />
                    <span className="profile-editor-help">Availability is checked when you save.</span>
                </div>
                <div className="form-group">
                    <label className="form-label" htmlFor="profile-email">Email address</label>
                    <input
                        id="profile-email"
                        type="email"
                        className="form-control"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        maxLength={254}
                        autoComplete="email"
                        required
                    />
                    <span className="profile-editor-help">This address is used to sign in.</span>
                </div>
            </div>
            <div className="profile-editor-actions">
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setEditing(false); setError(''); }}
                    disabled={saving}
                >
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving} aria-busy={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                </button>
            </div>
        </form>
    );
};

export default ProfileEditor;
