import React from 'react'
import { useState} from 'react'
import { apiRequest } from '../services/api';
import './Login.css'
import Navigation from '../components/Navigation';

function Login({ onLogin, onNavigate }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            const data = await apiRequest('/api/users/login', {
                method: 'POST',
                body: JSON.stringify({username, password})
            });

            onLogin();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }

    }

    return (
        <div className = "login-container">
            <div className = "login-card"> 
                <h1>Welcome Back!!</h1>
                <p>Please log in to your account.</p>
            </div>

            <form onSubmit = {handleLogin}>
                <label htmlFor = "username"> Username </label>
                <input 
                    type = "text"
                    value = {username}
                    onChange = {(event) => setUsername(event.target.value)} required
                    />
                <label htmlFor = "password"> Password </label>
                <input
                    type = "password"
                    value = {password}
                    onChange = {(event) => setPassword(event.target.value)} required
                    />
                
                {error && <p className = "error-message"> {error} </p>}
                <button type = "submit" disabled = {loading}>
                    {loading ? 'Logging in...' : 'Log In'}
                </button>
            </form>

            <p>
                Don't have an account?{''}
                <button type = "button" onClick = {() => onNavigate('register')}>
                    Register here
                </button>
            </p>
        </div>
    );
}

export default Login;