
import { useState } from 'react';
import API from './api';
import './Auth.css';

function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                const response = await API.post('/auth/login', {
                    email,
                    password
                });

                localStorage.setItem('token', response.data.token);
                localStorage.setItem(
                    'user',
                    JSON.stringify(response.data.user)
                );

                onLogin(response.data.user);
            } else {
                await API.post('/auth/register', {
                    name,
                    email,
                    password
                });

                setIsLogin(true);
                setPassword('');
                setError('Account created successfully! Please log in.');
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>TaskFlow</h1>

                <h2>{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>

                <p>
                    {isLogin
                        ? 'Log in to manage your tasks.'
                        : 'Sign up to get started with TaskFlow.'}
                </p>

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Your Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password (minimum 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                    />

                    {error && <div className="auth-message">{error}</div>}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? 'Please wait...'
                            : isLogin
                                ? 'Log In'
                                : 'Sign Up'}
                    </button>
                </form>

                <div className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : 'Already have an account?'}

                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError('');
                            setPassword('');
                        }}
                    >
                        {isLogin ? 'Sign Up' : 'Log In'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Auth;
