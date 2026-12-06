
import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import './History.css';
import Navigation from '../components/Navigation';

function History({currentPage, onNavigate}) {
    const [tasks, setTasks] = useState([]);
    const [redemptions, setRedemptions] = useState([]);

    const [summary, setSummary] = useState({
        totalRedeemedRewards: 0,
        totalPointsSpent: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadHistory() {
            try {
                setError('');

                const [taskData, redeemedData, summaryData] =
                    await Promise.all([
                        apiRequest('/api/tasks'),
                        apiRequest('/api/rewards/redeemed'),
                        apiRequest('/api/rewards/summary')
                    ]);

                setTasks(Array.isArray(taskData) ? taskData : []);

                const redeemedList = Array.isArray(redeemedData)
                    ? redeemedData
                    : redeemedData.redeemedRewards || [];

                setRedemptions(redeemedList);

                setSummary({
                    totalRedeemedRewards:
                        summaryData.totalRedeemedRewards ?? 0,
                    totalPointsSpent:
                        summaryData.totalPointsSpent ?? 0
                });

            } catch (err) {
                setError(err.message || 'Unable to load your history.');
            } finally {
                setLoading(false);
            }
        }

        loadHistory();
    }, []);

    function formatDate(date) {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleString();
    }

    if (loading) {
        return (
            <main className="history-page">
                <p className="history-loading">Loading your history...</p>
            </main>
        );
    }

  if (loading) {
        return (
            <>
                <Navigation
                    currentPage={currentPage}
                    onNavigate={onNavigate}
                />
                <main className="history-page">
                    <p>Loading your history...</p>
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

        <main className="history-page">
            <header className="history-header">
                <p className="history-eyebrow">Look how far you've come</p>
                <h1>Your Karma History 📖</h1>
                <p>Review your activities and the rewards you've enjoyed.</p>
            </header>

            {error && <p className="history-error">{error}</p>}

            <section className="history-summary">
                <article className="history-summary-card">
                    <span>🎁</span>
                    <div>
                        <p>Rewards Redeemed</p>
                        <h2>{summary.totalRedeemedRewards}</h2>
                    </div>
                </article>

                <article className="history-summary-card">
                    <span>💗</span>
                    <div>
                        <p>Points Spent</p>
                        <h2>{summary.totalPointsSpent}</h2>
                    </div>
                </article>
            </section>

            <section className="history-section">
                <div className="history-section-heading">
                    <div>
                        <p className="history-eyebrow">Your journey</p>
                        <h2>Task Activity</h2>
                    </div>
                    <span>✨</span>
                </div>

                {tasks.length === 0 ? (
                    <p className="history-empty">
                        No activity yet. Complete your first task to begin!
                    </p>
                ) : (
                    <div className="history-list">
                        {tasks.map((task) => (
                            <article
                                className="history-item"
                                key={task._id}
                            >
                                <div className="history-item-icon">
                                    {task.points >= 0 ? '💚' : '💔'}
                                </div>

                                <div className="history-item-details">
                                    <h3>{task.title}</h3>
                                    <p>{task.description}</p>
                                    <span>
                                        {formatDate(
                                            task.dateCreated || task.dateUpdated
                                        )}
                                    </span>
                                </div>

                                <strong className={
                                    task.points >= 0
                                        ? 'history-positive'
                                        : 'history-negative'
                                }>
                                    {task.points > 0 ? '+' : ''}
                                    {task.points} pts
                                </strong>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section className="history-section">
                <div className="history-section-heading">
                    <div>
                        <p className="history-eyebrow">Little things to enjoy</p>
                        <h2>Redeemed Rewards</h2>
                    </div>
                    <span>🎀</span>
                </div>

                {redemptions.length === 0 ? (
                    <p className="history-empty">
                        You haven't redeemed any rewards yet. Keep earning points!
                    </p>
                ) : (
                    <div className="history-list">
                        {redemptions.map((reward, index) => (
                            <article
                                className="history-item"
                                key={reward._id || index}
                            >
                                <div className="history-item-icon">🎁</div>

                                <div className="history-item-details">
                                    <h3>
                                        {reward.rewardName ||
                                            reward.name ||
                                            'Redeemed Reward'}
                                    </h3>

                                    <p>
                                        {reward.rewardDescription ||
                                            'Reward redeemed successfully'}
                                    </p>

                                    <span>
                                        {formatDate(
                                            reward.dateRedeemed ||
                                            reward.dateCreated
                                        )}
                                    </span>
                                </div>

                                <strong className="history-negative">
                                    -{reward.rewardCost ?? reward.pointsSpent ?? 0} pts
                                </strong>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
        </>
    );
}

export default History;
