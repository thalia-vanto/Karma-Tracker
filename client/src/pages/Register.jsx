import React from 'react';
import { useState } from 'react';
import { apiRequest} from '../services/api';
import './Register.css'
import Navigation from '../components/Navigation';

function Register ({currentPage, onNavigate}) {
    const[username, setUsername] = useState('');
    const[password, setPassword] = useState('');
    const[error, setError] = useState('');
    const[loading, setLoading] = useState(false);

    async function handleRegister (event) {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            const data = await apiRequest('/api/users/register', {
                method: 'POST',
                body: JSON.stringify({ username, password})
            });

            alert(data.message);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
            <div className = "register-container">
                <div className = "register-card" >
                    <h1> Welcome!! </h1>
                    <p> Please sign in here. </p>
                </div>

                <form onSubmit = {handleRegister}>
                    <label htmlFor = "username"> Username </label>
                    <input 
                        id = "username"
                        type = "text"
                        value = {username}
                        onChange = {(event) => setUsername(event.target.value)}
                        minLength = {3}
                        maxLength = {30}
                        required
                    />

                    <label htmlFor = "password"> Password </label>
                    <input 
                        id = "username"
                        type = "password"
                        value = {password}
                        onChange = {(event => setPassword(event.target.value))}
                        minLength = {8}
                        required
                    />

                    {error && (
                        <p className = "error-message"> {error} </p>
                    )}

                    <button type = "submit" disabled = {loading}>
                        {loading ? 'Creating Account':'Register'}
                    </button>
                </form>

                <p>
                    Already have an account?{''}
                    <button type = "button" onClick = {() => onNavigate('login')}> 
                        Log in here 
                    </button>
                </p>
            </div>
        )
}

export default Register