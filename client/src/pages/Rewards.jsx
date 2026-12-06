import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import './Rewards.css'
import Navigation from '../components/Navigation';
const emptyForm = {
    rewardName: '',
    rewardDescription: '',
    rewardCost: ''
};

function Rewards({currentPage, onNavigate}) {
    const [rewards, setRewards] = useState([]);
    const [balance, setBalance] = useState(0);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

async function loadRewards() {
    try {
        setError('');

        const [rewardData, pointsData] = await Promise.all([
            apiRequest('/api/rewards'),
            apiRequest('/api/points')
        ]);

        setRewards(Array.isArray(rewardData) ? rewardData : []);
        setBalance(pointsData.totalPoints ?? 0);
    } catch (err) {
        setError(err.message || 'Unable to load records');
    } finally {
        setLoading(false);
    }
}

useEffect(() => {
    loadRewards();
}, []);

function handleChange(event) {
    setForm({
        ...form,
        [event.target.name]: event.target.value
    });
}

async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setMessage('');
    setSaving(true);

    try {
        const rewardData = {
                rewardName: form.rewardName.trim(),
                rewardDescription: form.rewardDescription.trim(),
                rewardCost: Number(form.rewardCost)
        };

        if (editingId) {
            await apiRequest(`/api/rewards/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(rewardData)
            });

                setMessage('Reward updated successfully!');
            } else {
                await apiRequest('/api/rewards', {
                    method: 'POST',
                    body: JSON.stringify(rewardData)
            });

                setMessage('Reward added successfully!');
        }

        setForm(emptyForm);
        setEditingId(null);
        await loadRewards();
    } catch (err) {
        setError(err.message || 'Unable to save reward.');
    } finally {
        setSaving(false);
    }
}

function handleEdit(reward) {
    setEditingId(reward._id);

    setForm({
        rewardName: reward.rewardName,
        rewardDescription: reward.rewardDescription,
        rewardCost: String(reward.rewardCost)
    });

    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this reward?')) {
        return;
    }

    setError('');
    setMessage('');

    try {            
        await apiRequest(`/api/rewards/${id}`, {
        method: 'DELETE'
        });

        setMessage('Reward deleted successfully!');
        await loadRewards();
     } catch (err) {
        setError(err.message || 'Unable to delete reward.');
    }
}

async function handleRedeem(id) {
        if (!window.confirm('Would you like to redeem this reward?')) {
            return;
        }

        setError('');
        setMessage('');

        try {
            const data = await apiRequest(`/api/rewards/redeem/${id}`, {
                method: 'POST'
            });

            setMessage(data.message || 'Reward redeemed successfully!');
            await loadRewards();
        } catch (err) {
            setError(err.message || 'Unable to redeem reward.');
        }
    }

    function cancelEdit() {
        setEditingId(null);
        setForm(emptyForm);
        setError('');
        setMessage('');
    }
if (loading) {
    return (
        <>
            <Navigation
                currentPage={currentPage}
                onNavigate={onNavigate}
            />
            <main className="rewards-page">
                <p>Loading your rewards...</p>
            </main>
        </>
    );
}
    return (
        <>

            <Navigation
                currentPage={currentPage}
                onNavigate={onNavigate}
                />

        <main className="rewards-page">
            <header className="rewards-header">
                <p className="rewards-eyebrow">A little something to look forward to</p>
                <h1>Your Rewards 🎁</h1>
                <p>Turn your positive actions into meaningful rewards!</p>
            </header>

            <section className="rewards-balance">
                <div>
                    <p>Available Karma Balance</p>
                    <h2>{balance} points</h2>
                </div>
                <span>💖</span>
            </section>

            {error && <p className="rewards-error">{error}</p>}
            {message && <p className="rewards-message">{message}</p>}

            <section className="reward-form-section">
                <h2>{editingId ? 'Edit Reward' : 'Add a New Reward'}</h2>

                <form onSubmit={handleSubmit} className="reward-form">
                    <label htmlFor="rewardName">Reward Name</label>
                    <input
                        id="rewardName"
                        name="rewardName"
                        value={form.rewardName}
                        onChange={handleChange}
                        placeholder="Example: Movie night"
                        required
                    />

                    <label htmlFor="rewardDescription">Description</label>
                    <textarea
                        id="rewardDescription"
                        name="rewardDescription"
                        value={form.rewardDescription}
                        onChange={handleChange}
                        placeholder="Describe your reward..."
                        required
                    />

                    <label htmlFor="rewardCost">Point Cost</label>
                    <input
                        id="rewardCost"
                        name="rewardCost"
                        type="number"
                        min="1"
                        step="1"
                        value={form.rewardCost}
                        onChange={handleChange}
                        placeholder="Enter points required"
                        required
                    />

                    <div className="reward-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Reward'
                                    : 'Add Reward'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="cancel-button"
                                onClick={cancelEdit}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="available-rewards">
                <div className="rewards-section-heading">
                    <h2>Available Rewards</h2>
                    <span>✨</span>
                </div>

                {rewards.length === 0 ? (
                    <p className="rewards-empty">
                        No rewards available yet. Add your first reward above!
                    </p>
                ) : (
                    <div className="rewards-grid">
                        {rewards.map((reward) => (
                            <article className="reward-item" key={reward._id}>
                                <span className="reward-item-icon">🎀</span>

                                <h3>{reward.rewardName}</h3>
                                <p>{reward.rewardDescription}</p>

                                <strong>
                                    {reward.rewardCost} points
                                </strong>

                                <div className="reward-item-actions">
                                    <button
                                        onClick={() => handleRedeem(reward._id)}
                                        disabled={balance < reward.rewardCost}
                                        className="redeem-button"
                                    >
                                        {balance < reward.rewardCost
                                            ? 'Not Enough Points'
                                            : 'Redeem Reward'}
                                    </button>

                                    <button
                                        onClick={() => handleEdit(reward)}
                                        className="edit-button"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(reward._id)}
                                        className="delete-button"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
        </>
    );
}

export default Rewards;