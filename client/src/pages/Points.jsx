
import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import './Points.css';
import Navigation from '../components/Navigation';

function Points({currentPage, onNavigate}) {
    const [summary, setSummary] = useState({
        totalPoints: 0,
        positivePoints: 0,
        negativePoints: 0
    });

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadPoints() {
            try {
                setError('');

                const [summaryData, tasksData] = await Promise.all([
                    apiRequest('/api/points/summary'),
                    apiRequest('/api/tasks')
                ]);

                setSummary({
                    totalPoints: summaryData.totalPoints ?? 0,
                    positivePoints: summaryData.positivePoints ?? 0,
                    negativePoints: summaryData.negativePoints ?? 0
                });

                setTransactions(
                    Array.isArray(tasksData) ? tasksData : []
                );

            } catch (err) {
                setError(err.message || 'Unable to load your points.');
            } finally {
                setLoading(false);
            }
        }

        loadPoints();
    }, []);

    function formatDate(date) {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleDateString();
    }

    if (loading) {
        return (
            <>
                <Navigation
                    currentPage={currentPage}
                    onNavigate={onNavigate}
                />

            <div className="points-page">
                <p className="points-loading">Loading your points...</p>
            </div>
            </>
        );
    }

    return (
        <>

            <Navigation
                currentPage={currentPage}
                onNavigate={onNavigate}
                />

        <div className="points-page">
            <header className="points-header">
                <p className="points-eyebrow">Your Karma Journey</p>
                <h1>Points Overview 💗</h1>
                <p>Keep track of the positive choices you've made!</p>
            </header>

            {error && (
                <p className="points-error">{error}</p>
            )}

            <section className="points-balance-card">
                <div>
                    <p className="points-label">Available Karma Balance</p>
                    <h2>{summary.totalPoints} points</h2>
                    <p>Your actions make a difference!</p>
                </div>
                <span className="points-big-icon">💖</span>
            </section>

            <section className="points-stats">
                <article className="points-stat-card earned">
                    <span>💚</span>
                    <h3>Points Earned</h3>
                    <p>+{summary.positivePoints}</p>
                </article>

                <article className="points-stat-card deducted">
                    <span>💔</span>
                    <h3>Points Deducted</h3>
                    <p>-{summary.negativePoints}</p>
                </article>
            </section>

            <section className="points-history">
                <div className="points-section-heading">
                    <div>
                        <p className="points-eyebrow">Your Activity</p>
                        <h2>Points History</h2>
                    </div>
                    <span>✨</span>
                </div>

                {transactions.length === 0 ? (
                    <p className="points-empty">
                        No point transactions yet. Complete a task to get started!
                    </p>
                ) : (
                    <div className="points-transaction-list">
                        {transactions.map((task) => (
                            <article
                                className="points-transaction"
                                key={task._id}
                            >
                                <div className="transaction-info">
                                    <h3>{task.title}</h3>
                                    <p>{task.description}</p>
                                    <span>{formatDate(task.dateCreated)}</span>
                                </div>

                                <strong className={
                                    task.points >= 0
                                        ? 'transaction-positive'
                                        : 'transaction-negative'
                                }>
                                    {task.points > 0 ? '+' : ''}
                                    {task.points} pts
                                </strong>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
        </>
    );
}

export default Points;
