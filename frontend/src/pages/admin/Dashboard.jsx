import { hasPasswordSpecialCharacter } from '../../utils/validation';
import PageHeading from '../../components/PageHeading';
import EmptyState from '../../components/EmptyState';
import DialogLayer from '../../components/DialogLayer';
import React, { useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/contexts';
import AppLayout from '../../components/AppLayout';
import api from '../../services/api';

const Dashboard = ({ section = 'dashboard' }) => {
    const { user, checkUsername, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [routeParams] = useSearchParams();
    const activeTab = section;
    const [dashboardNotice, setDashboardNotice] = useState(null);


    // Paginated Users State (Super Admin User Management)
    const [usersData, setUsersData] = useState({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 10 });
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState(() => ['ADMIN', 'COMPANY_ADMIN', 'RECRUITER', 'CANDIDATE'].includes(routeParams.get('role')) ? routeParams.get('role') : 'ALL');
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [usersError, setUsersError] = useState('');

    // Create Company Admin Modal State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [modalError, setModalError] = useState('');
    const [modalSuccess, setModalSuccess] = useState('');
    const [modalLoading, setModalLoading] = useState(false);
    const createLock = useRef(false);
    const [accessTarget, setAccessTarget] = useState(null);
    const [accessBusy, setAccessBusy] = useState(false);
    const [accessError, setAccessError] = useState('');
    const accessLock = useRef(false);

    // Username check state for modal
    const [usernameStatus, setUsernameStatus] = useState('idle');
    const [usernameMessage, setUsernameMessage] = useState('');

    useEffect(() => {
        document.title = "Admin Control Center - ATS";
    }, []);

    // Fetch Paginated Users
    const fetchUsers = useCallback(async () => {
        setLoadingUsers(true);
        setUsersError('');
        try {
            const params = {
                page,
                size: pageSize,
                search: search.trim() || undefined,
                role: roleFilter !== 'ALL' ? roleFilter : undefined
            };
            const response = await api.get('/admin/users', { params });
            if (response.data && response.data.success && response.data.data) {
                setUsersData(response.data.data);
            }
        } catch (err) {
            setUsersError(err.response?.data?.message || 'Failed to fetch users');
        } finally {
            setLoadingUsers(false);
        }
    }, [page, pageSize, search, roleFilter]);

    useEffect(() => {
        if (activeTab !== 'users' && activeTab !== 'dashboard') return;
        const timer = setTimeout(fetchUsers, activeTab === 'users' ? 300 : 0);
        return () => clearTimeout(timer);
    }, [activeTab, fetchUsers]);

    // Live Username Verification for Modal
    useEffect(() => {
        let isCurrent = true;
        if (!username || username.trim().length === 0) {
            setUsernameStatus('idle');
            setUsernameMessage('');
            return;
        }

        const clean = username.trim().toLowerCase();
        const validFormat = /^[a-zA-Z0-9._]{3,30}$/.test(clean);
        if (!validFormat) {
            setUsernameStatus('invalid');
            setUsernameMessage('3-30 characters (letters, numbers, underscores, or dots)');
            return;
        }

        setUsernameStatus('checking');
        setUsernameMessage('Checking availability...');

        const timer = setTimeout(async () => {
            const result = await checkUsername(clean);
            if (isCurrent) {
                if (result.available) {
                    setUsernameStatus('available');
                    setUsernameMessage('Username is available');
                } else {
                    setUsernameStatus('unavailable');
                    setUsernameMessage(result.message || 'Username is not available');
                }
            }
        }, 350);

        return () => {
            isCurrent = false;
            clearTimeout(timer);
        };
    }, [username, checkUsername]);

    const handleCreateCompanyAdmin = async (e) => {
        e.preventDefault();
        if (createLock.current) return;
        setModalError('');
        setModalSuccess('');

        if (!fullName.trim() || !email.trim() || !password || !companyName.trim()) {
            setModalError('All fields are required.');
            return;
        }

        const pwd = password;
        if (pwd.length < 8 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd) || !hasPasswordSpecialCharacter(pwd)) {
            setModalError('Initial password must be at least 8 characters long and contain at least one capital letter, one number, and one special character.');
            return;
        }

        if (usernameStatus !== 'available') {
            setModalError('Please enter a valid and available username.');
            return;
        }

        createLock.current = true;
        setModalLoading(true);
        try {
            const response = await api.post('/admin/company-admins', {
                fullName: fullName.trim(),
                username: username.trim().toLowerCase(),
                email: email.trim(),
                password,
                companyName: companyName.trim()
            });

            if (response.data && response.data.success) {
                setModalSuccess('Company administrator created. They will update their password at first sign-in.');
                setFullName('');
                setUsername('');
                setEmail('');
                setPassword('');
                setCompanyName('');
                setUsernameStatus('idle');
                fetchUsers();
                setTimeout(() => {
                    setShowCreateModal(false);
                    setModalSuccess('');
                }, 1500);
            }
        } catch (err) {
            setModalError(err.response?.data?.message || 'Failed to create Company Admin.');
        } finally {
            createLock.current = false;
            setModalLoading(false);
        }
    };

    const handleToggleStatus = async (userId, currentEnabled) => {
        if (accessLock.current) return;
        accessLock.current = true;
        setAccessBusy(true);
        setAccessError('');
        try {
            await api.patch(`/admin/users/${userId}/status?enabled=${!currentEnabled}`);
            fetchUsers();
            setAccessTarget(null);
        } catch (err) {
            setAccessError(err.response?.data?.message || 'Could not update account access.');
        } finally {
            accessLock.current = false;
            setAccessBusy(false);
        }
    };

    const navigationItems = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            path: '/admin/dashboard',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="9"></rect>
                    <rect x="14" y="3" width="7" height="5"></rect>
                    <rect x="14" y="12" width="7" height="9"></rect>
                    <rect x="3" y="16" width="7" height="5"></rect>
                </svg>
            )
        },
        {
            id: 'users',
            label: 'User directory',
            path: '/admin/users',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
            )
        },
        {
            id: 'profile',
            label: 'Profile',
            path: '/admin/profile',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
            )
        },
    ];

    return (
        <AppLayout
            activeTab={activeTab}
            navigationItems={navigationItems}
            roleTitle="Super Administrator"
        >
            {dashboardNotice && (
                <div className={`alert ${dashboardNotice.type === 'success' ? 'alert-success' : 'alert-danger'}`} role={dashboardNotice.type === 'success' ? 'status' : 'alert'} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <span>{dashboardNotice.text}</span>
                    <button type="button" className="btn btn-ghost btn-sm" aria-label="Dismiss message" onClick={() => setDashboardNotice(null)}>✕</button>
                </div>
            )}
            {activeTab === 'dashboard' && (
                <section className="platform-workspace">
                    <PageHeading title="Platform administration" eyebrow="Super administrator" description="Manage company administrators and account access.">
                        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>Create company admin</button>
                    </PageHeading>
                    <div className="platform-overview-grid">
                        <section className="platform-directory card">
                            <div className="card-header"><h2 className="card-title">Account directory</h2><button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/users')}>Open directory</button></div>
                            <div className="card-body">
                                {loadingUsers ? <p role="status">Loading accounts…</p> : usersError ? <p role="alert">{usersError}</p> : usersData.content.length ? usersData.content.slice(0, 5).map(account => <div className="account-row" key={account.id}><div><strong>{account.fullName}</strong><p>{account.email}</p></div><span className="badge badge-info">{account.role.replaceAll('_', ' ')}</span><span className={`badge ${account.enabled ? 'badge-success' : 'badge-warning'}`}>{account.enabled ? 'Active' : 'Disabled'}</span></div>) : <EmptyState title="No accounts to display">Create a company administrator to begin onboarding a company.</EmptyState>}
                            </div>
                        </section>
                        <aside className="platform-access glass-panel">
                            <span className="page-eyebrow">Platform access</span>
                            <div className="summary-value"><span>Registered accounts</span><strong>{loadingUsers ? '—' : usersError ? 'Unavailable' : usersData.totalElements}</strong></div>
                            <h2>Company administration</h2><p>Create a company administrator to manage its recruiters and hiring configuration.</p>
                            <button className="btn btn-secondary" onClick={() => { setRoleFilter('COMPANY_ADMIN'); navigate('/admin/users?role=COMPANY_ADMIN'); }}>View company admins</button>
                        </aside>
                    </div>
                </section>
            )}

            {activeTab === 'users' && (
                <div className="card">
                    <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 className="card-title">User directory</h3>
                            <p className="card-subtitle">{usersData.totalElements || 0} accounts</p>
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowCreateModal(true)}
                            style={{ fontWeight: 600, fontSize: '0.9rem' }}
                        >
                            Create company admin
                        </button>
                    </div>

                    <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {/* Filters Bar */}
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <div style={{ flex: 1, minWidth: '220px' }}>
                                <input
                                    type="text"
                                    className="form-control"
                                    aria-label="Search user directory" placeholder="Name, email, or username"
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                                />
                            </div>

                            <div style={{ width: '180px' }}>
                                <select
                                    className="form-control"
                                    aria-label="Filter accounts by role" value={roleFilter}
                                    onChange={(e) => { setRoleFilter(e.target.value); setPage(0); }}
                                >
                                    <option value="ALL">All Roles</option>
                                    <option value="ADMIN">Super Admin</option>
                                    <option value="COMPANY_ADMIN">Company Admin</option>
                                    <option value="RECRUITER">Recruiter</option>
                                    <option value="CANDIDATE">Candidate</option>
                                </select>
                            </div>

                            <div style={{ width: '120px' }}>
                                <select
                                    className="form-control"
                                    aria-label="Accounts per page" value={pageSize}
                                    onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
                                >
                                    <option value={10}>10 / page</option>
                                    <option value={25}>25 / page</option>
                                    <option value={50}>50 / page</option>
                                </select>
                            </div>
                        </div>

                        {usersError && (
                            <div className="alert alert-danger">{usersError}</div>
                        )}

                        {/* Paginated User Table */}
                        {loadingUsers ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                Loading user directory...
                            </div>
                        ) : usersData.content.length === 0 ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                No users found matching current filters.
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                                            <th style={{ padding: '0.75rem 1rem' }}>User</th>
                                            <th style={{ padding: '0.75rem 1rem' }}>Handle</th>
                                            <th style={{ padding: '0.75rem 1rem' }}>Email</th>
                                            <th style={{ padding: '0.75rem 1rem' }}>Role</th>
                                            <th style={{ padding: '0.75rem 1rem' }}>Company</th>
                                            <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                                            <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {usersData.content.map(u => (
                                            <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{u.fullName}</td>
                                                <td style={{ padding: '0.85rem 1rem', color: 'var(--primary-color)', fontWeight: 500 }}>@{u.username}</td>
                                                <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    <span className={`badge ${
                                                        u.role === 'ADMIN' ? 'badge-danger' :
                                                        u.role === 'COMPANY_ADMIN' ? 'badge-warning' :
                                                        u.role === 'RECRUITER' ? 'badge-success' : 'badge-info'
                                                    }`} style={{ fontSize: '0.75rem' }}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                                                    {u.companyName || '-'}
                                                </td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    <span className={`badge ${u.enabled ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.75rem' }}>
                                                        {u.enabled ? 'Active' : 'Disabled'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                                                    {((user?.id && u.id === user.id) || (user?.email && u.email && u.email.toLowerCase() === user.email.toLowerCase())) ? (
                                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>-</span>
                                                    ) : (
                                                        <button
                                                            className={`btn btn-sm ${u.enabled ? 'btn-ghost' : 'btn-primary'}`}
                                                            onClick={() => { setAccessError(''); setAccessTarget(u); }}
                                                            style={{ fontSize: '0.8rem', padding: '0.25rem 0.65rem' }}
                                                        >
                                                            {u.enabled ? 'Disable' : 'Enable'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination Bar */}
                        {usersData.totalPages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    Page {usersData.number + 1} of {usersData.totalPages}
                                </span>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        disabled={usersData.number === 0}
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        disabled={usersData.number >= usersData.totalPages - 1}
                                        onClick={() => setPage(p => p + 1)}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'profile' && (
                <section className="profile-page">
                    <div className="page-heading">
                        <div>
                            <h1>Profile</h1>
                        </div>
                    </div>
                    <div className="profile-grid">
                        <section className="card profile-card">
                            <div className="card-header">
                                <h2 className="card-title">Account details</h2>
                            </div>
                            <div className="card-body profile-details">
                                <div className="profile-field">
                                    <span>Full name</span>
                                    <strong>{user?.fullName || '—'}</strong>
                                </div>
                                <div className="profile-field">
                                    <span>Email address</span>
                                    <strong>{user?.email || '—'}</strong>
                                </div>
                                {user?.username && (
                                    <div className="profile-field">
                                        <span>Username</span>
                                        <strong>@{user.username}</strong>
                                    </div>
                                )}
                                <div className="profile-field">
                                    <span>Role</span>
                                    <strong>Super Administrator</strong>
                                </div>
                                {user?.createdAt && (
                                    <div className="profile-field">
                                        <span>Account created</span>
                                        <strong>{new Date(user.createdAt).toLocaleDateString()}</strong>
                                    </div>
                                )}
                            </div>
                        </section>
                        <section className="card profile-card">
                            <div className="card-header">
                                <h2 className="card-title">Account actions</h2>
                            </div>
                            <div className="card-body profile-actions">
                                <button type="button" className="btn btn-danger" onClick={logout}>Sign out</button>
                            </div>
                        </section>
                    </div>
                </section>
            )}

            {accessTarget && <DialogLayer label="Confirm account access change" onClose={() => setAccessTarget(null)} busy={accessBusy}>
                <section className="confirmation-dialog">
                    <div className="confirmation-dialog-body"><h2>{accessTarget.enabled ? 'Disable' : 'Enable'} account?</h2><p>{accessTarget.enabled ? 'Remove platform access for' : 'Restore platform access for'} <strong>{accessTarget.fullName}</strong>?</p>{accessError && <div className="alert alert-danger" role="alert">{accessError}</div>}</div>
                    <div className="confirmation-dialog-actions"><button className="btn btn-secondary" disabled={accessBusy} onClick={() => setAccessTarget(null)}>Cancel</button><button className={`btn ${accessTarget.enabled ? 'btn-danger' : 'btn-primary'}`} disabled={accessBusy} onClick={() => handleToggleStatus(accessTarget.id, accessTarget.enabled)}>{accessBusy ? 'Updating…' : 'Confirm'}</button></div>
                </section>
            </DialogLayer>}

            {/* Modal: Create Company Admin */}
            {showCreateModal && (
                <DialogLayer label="Create company administrator" onClose={() => setShowCreateModal(false)} busy={modalLoading}>
                    <div className="card" style={{ maxWidth: '460px', width: '100%', borderRadius: '14px', backgroundColor: 'var(--bg-primary)' }}>
                        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 className="card-title" style={{ fontSize: '1.2rem', fontWeight: 700 }}>Create Company Admin</h3>
                            <button
                                className="btn btn-ghost btn-sm"
                                disabled={modalLoading} onClick={() => setShowCreateModal(false)}
                                style={{ fontSize: '1.1rem', lineHeight: 1 }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="card-body">
                            {modalError && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{modalError}</div>}
                            {modalSuccess && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{modalSuccess}</div>}

                            <form onSubmit={handleCreateCompanyAdmin} noValidate>
                                <div className="form-group" style={{ marginBottom: '1rem' }}>
                                    <label className="form-label" htmlFor="caFullName">Full Name</label>
                                    <input
                                        type="text"
                                        id="caFullName"
                                        className="form-control"
                                        placeholder="e.g. Sarah Jenkins"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '1rem' }}>
                                    <label className="form-label" htmlFor="caCompanyName">Company Name</label>
                                    <input
                                        type="text"
                                        id="caCompanyName"
                                        className="form-control"
                                        placeholder="e.g. Acme Corp"
                                        value={companyName}
                                        onChange={(e) => setCompanyName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <label className="form-label" htmlFor="caUsername">Username Handle</label>
                                        {usernameStatus !== 'idle' && (
                                            <span style={{
                                                fontSize: '0.78rem',
                                                fontWeight: 600,
                                                color: usernameStatus === 'available' ? 'var(--success-color)' :
                                                       usernameStatus === 'checking' ? 'var(--text-secondary)' : 'var(--danger-color)'
                                            }}>
                                                {usernameMessage}
                                            </span>
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        id="caUsername"
                                        className="form-control"
                                        placeholder="sarah_admin"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '1rem' }}>
                                    <label className="form-label" htmlFor="caEmail">Work Email</label>
                                    <input
                                        type="email"
                                        id="caEmail"
                                        className="form-control"
                                        placeholder="sarah@acme.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                    <label className="form-label" htmlFor="caPassword">Initial Default Password</label>
                                    <input
                                        type="password"
                                        id="caPassword"
                                        className="form-control"
                                        placeholder="Default password (User must update on 1st login)"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={modalLoading} onClick={() => setShowCreateModal(false)}
                                        style={{ flex: 1 }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={modalLoading || usernameStatus !== 'available'}
                                        style={{ flex: 2, fontWeight: 700 }}
                                    >
                                        {modalLoading ? 'Creating...' : 'Create Company Admin'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </DialogLayer>
            )}
        </AppLayout>
    );
};

export default Dashboard;
