
import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import './Dashboard.css';
import Navigation from '../components/Navigation';

function StatName({ title, description, value, symbol, styleName }) {
    return (
        <article className={`stat-card ${styleName}`}>
            <div className="stat-card-top">
                <span>{title}</span>
                <span className="stat-symbol">{symbol}</span>
            </div>

            <h3>{value}</h3>
            <p>{description}</p>
        </article>
    );
}

function Dashboard({ currentPage, onNavigate }) {
    const [balance, setBalance] = useState(0);
    const [positivePoints, setPositivePoints] = useState(0);
    const [negativePoints, setNegativePoints] = useState(0);
    const [tasks, setTasks] = useState([]);
    const [rewards, setRewards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadDashboard() {
            try {
                setError('');

                const [
                    pointsData,
                    summaryData,
                    tasksData,
                    rewardsData
                ] = await Promise.all([
                    apiRequest('/api/points'),
                    apiRequest('/api/points/summary'),
                    apiRequest('/api/tasks'),
                    apiRequest('/api/rewards')
                ]);

                setBalance(pointsData.totalPoints ?? 0);

                setPositivePoints(summaryData.positivePoints ?? 0);

                setNegativePoints(
                    Math.abs(summaryData.negativePoints ?? 0)
                );

                setTasks(Array.isArray(tasksData) ? tasksData : []);

                setRewards(Array.isArray(rewardsData) ? rewardsData : []);

            } catch (err) {
                setError(err.message || 'Unable to load dashboard data.');
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const recentActivities = [...tasks]
        .sort((a, b) => {
            return new Date(b.dateCreated || 0) -
                   new Date(a.dateCreated || 0);
        })
        .slice(0, 5);

    return (
        <div className="app-shell">

            <Navigation
                currentPage={currentPage}
                onNavigate={onNavigate}
            />

            <main className="dashboard" id="overview">

                <section className="welcome-section">
                    <div>
                        <p className="eyebrow">
                            Your personal Karma space!!
                        </p>

                        <h1>Welcome to Your Karma Tracker</h1>

                        <p className="welcome-description">
                            Sure to help you make positive choices.☺️
                        </p>
                    </div>

                    <div className="welcome-decoration" aria-hidden="true">
                        ❤️
                    </div>
                </section>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <section className="balance-card">
                    <div>
                        <p className="balance-label">
                            Your Karma Balance
                        </p>

                        <h2>
                            {loading ? '...' : balance} points
                        </h2>

                        <p className="balance-description">
                            Keep up the good work!
                        </p>
                    </div>

                    <div className="balance-decoration" aria-hidden="true">
                        💖
                    </div>
                </section>

                <section className="stats-grid" aria-label="Points statistics">

                    <StatName
                        title="Total Points Earned"
                        description="Points earned for good deeds you've performed."
                        value={loading ? '...' : positivePoints}
                        symbol="💖"
                        styleName="positive-card"
                    />

                    <StatName
                        title="Total Points Lost"
                        description="Points used or deducted."
                        value={loading ? '...' : negativePoints}
                        symbol="💔"
                        styleName="negative-card"
                    />

                    <StatName
                        title="Available Rewards"
                        description="Rewards you can redeem with your points."
                        value={loading ? '...' : rewards.length}
                        symbol="🎁"
                        styleName="rewards-card"
                    />

                </section>

                <div className="content-grid">

                    <section className="panel activity-panel" id="activity">

                        <div className="panel-header">
                            <div>
                                <p className="eyebrow">Your Activity</p>
                                <h2>Recent Activities</h2>
                            </div>

                            <span className="heading-decoration">❤️</span>
                        </div>

                        <div className="activity-list">

                            {loading ? (
                                <p>Loading activities...</p>
                            ) : recentActivities.length === 0 ? (
                                <p>No activities yet. Start tracking your karma!</p>
                            ) : (
                                recentActivities.map((activity) => (
                                    <article
                                        className="activity-card"
                                        key={activity._id}
                                    >
                                        <div className="activity-icon">
                                            {activity.points >= 0 ? '+' : '-'}
                                        </div>

                                        <div className="activity-details">
                                            <h3>{activity.title}</h3>

                                            <p>{activity.description}</p>

                                            <span className={
                                                activity.points >= 0
                                                    ? 'points-positive'
                                                    : 'points-negative'
                                            }>
                                                {activity.points > 0 ? '+' : ''}
                                                {activity.points} pts
                                            </span>
                                        </div>
                                    </article>
                                ))
                            )}

                        </div>
                    </section>

                    <section className="panel rewards-panel" id="rewards">

                        <div className="panel-header">
                            <div>
                                <p className="eyebrow">Your Rewards</p>
                                <h2>Available Rewards</h2>
                            </div>

                            <span className="heading-decoration">🎁</span>
                        </div>

                        <div className="rewards-list">

                            {loading ? (
                                <p>Loading rewards...</p>
                            ) : rewards.length === 0 ? (
                                <p>
                                    No rewards yet. Add something special
                                    to look forward to!
                                </p>
                            ) : (
                                rewards.map((reward) => (
                                    <article
                                        className="reward-card"
                                        key={reward._id}
                                    >
                                        <span className="reward-icon">
                                            🎀
                                        </span>

                                        <div>
                                            <h3>{reward.rewardName}</h3>

                                            <p>{reward.rewardDescription}</p>

                                            <strong>
                                                {reward.rewardCost} points
                                            </strong>
                                        </div>
                                    </article>
                                ))
                            )}

                        </div>

                        <div className="reward-note">
                            Your next reward is waiting for you!!
                        </div>

                    </section>

                </div>

                <footer className="dashboard-footer">
                    <p>Made with ❤️ by Thalia Vanto</p>
                </footer>

            </main>
        </div>
    );
}

export default Dashboard;
