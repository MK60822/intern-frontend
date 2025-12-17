import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError("");
        const result = await login(email, password, role);
        if (result.success) {
            navigate(role === 'admin' ? "/admin/dashboard" : role === 'teacher' ? "/teacher/dashboard" : "/student/dashboard");
        } else { setError(result.message); }
        setLoading(false);
    };

    return (
        <div className="min-vh-100 d-flex flex-wrap fade-in-up">
            {/* Left Panel: Form */}
            <div className="col-lg-5 col-12 d-flex align-items-center justify-content-center p-5" style={{background: 'var(--surface)'}}>
                <div className="card-professional p-5" style={{ maxWidth: "450px", width: "100%" }}>
                    <div className="mb-5 text-center">
                        <div className="d-flex align-items-center justify-content-center gap-3 mb-4">
                            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
                                <span className="text-white fw-bold" style={{fontSize: '1.2rem'}}>Q</span>
                            </div>
                            <h2 className="fw-bold m-0 text-heading" style={{color: 'var(--primary)'}}>QuickMark</h2>
                        </div>
                        <h1 className="fw-bold mb-3 text-heading" style={{fontSize: '2.2rem', color: 'var(--text-main)'}}>Welcome back</h1>
                        <p className="text-muted" style={{fontSize: '1rem', color: 'var(--text-secondary)'}}>Please enter your details to sign in.</p>
                    </div>

                    <div className="d-flex p-1 rounded-3 mb-4" style={{background: 'var(--surface-subtle)', border: '1px solid var(--border-subtle)'}}>
                        {['student', 'teacher', 'admin'].map(r => (
                            <button key={r} onClick={() => setRole(r)}
                                className={`flex-fill btn fw-semibold text-capitalize rounded-2 py-2 px-3 transition-all ${role === r ? 'bg-primary text-white' : 'text-muted'}`}
                                style={{
                                    border: 'none',
                                    fontSize: '0.9rem'
                                }}>
                                {r}
                            </button>
                        ))}
                    </div>

                    {error && <div className="alert alert-danger py-3 border-0 mb-4 fade-in-up" style={{
                        background: 'var(--error-light)',
                        color: 'var(--error)',
                        borderRadius: '12px',
                        border: '1px solid var(--error)'
                    }}>{error}</div>}

                    <form onSubmit={handleSubmit} className="slide-in-right">
                        <div className="form-group-elite mb-4">
                            <label className="form-label-elite" style={{color: 'var(--text-secondary)'}}>Email Address</label>
                            <input type="email" className="input-professional" placeholder="name@school.edu" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-group-elite mb-4">
                            <label className="form-label-elite" style={{color: 'var(--text-secondary)'}}>Password</label>
                            <input type="password" className="input-professional" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn-professional-primary w-100 mt-4" disabled={loading}>
                            {loading ? (
                                <span className="d-flex align-items-center justify-content-center gap-3">
                                    <div className="loading-professional"></div>
                                    <span>Processing...</span>
                                </span>
                            ) : 'Sign in'}
                        </button>
                    </form>

                    <div className="mt-5 text-center">
                        <span className="text-muted" style={{color: 'var(--text-muted)'}}>Don't have an account? </span>
                        <a href="/register" className="fw-semibold text-decoration-none" style={{color: 'var(--primary)'}}>Register now</a>
                    </div>
                </div>
            </div>

            {/* Right Panel: Visual */}
            <div className="col-lg-7 d-none d-lg-flex align-items-center justify-content-center position-relative overflow-hidden" style={{background: 'var(--bg-app)'}}>
                <div className="position-absolute" style={{
                    width: '800px',
                    height: '800px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.05) 50%, transparent 70%)',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    animation: 'pulse 4s ease-in-out infinite'
                }}></div>
                <div className="position-absolute" style={{
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
                    top: '30%',
                    left: '70%',
                    animation: 'float 6s ease-in-out infinite'
                }}></div>
                <div className="text-center position-relative z-1 p-5 slide-in-right">
                    <h1 className="display-3 fw-bold mb-4" style={{
                        background: 'var(--gradient-rainbow)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        letterSpacing: '-2px',
                        textShadow: '0 0 30px rgba(99, 102, 241, 0.3)',
                        animation: 'text-glow 3s ease-in-out infinite alternate'
                    }}>
                        Effortless Attendance.
                    </h1>
                    <p className="lead mb-5" style={{
                        maxWidth: '550px',
                        margin: '0 auto',
                        color: 'var(--text-secondary)',
                        fontSize: '1.2rem',
                        lineHeight: '1.7',
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                    }}>
                        Streamline your classroom management with our professional digital tracking solution powered by cutting-edge technology.
                    </p>
                    <div className="d-flex justify-content-center gap-4 mt-5">
                        <div className="badge-creative badge-info">Real-time Tracking</div>
                        <div className="badge-creative badge-success">QR Code Integration</div>
                        <div className="badge-creative badge-vip">Premium Analytics</div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Login;