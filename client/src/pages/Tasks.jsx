import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import './Tasks.css';
import Navigation from '../components/Navigation';

const emptyForm = {
    title: '',
    description: '',
    nature: 'positive',
    pointValue: ''
};

function Tasks ({currentPage, onNavigate}) {
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function loadTasks() {
        try {
            setError('');
            const data = await apiRequest('/api/tasks');
            setTasks(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadTasks();
    }, []);

    function handleChange(event) {
        const {name, value} = event.target;
        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setMessage('');

        const taskData = {
            ...form,
            pointValue: Number(form.pointValue)
        };

        try {
            if (editingId) {
                await apiRequest(`/api/tasks/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(taskData)
                });
                setMessage('Task updated successfully!');
            } else {
                await apiRequest(`/api/tasks`, {
                    method: 'POST',
                    body: JSON.stringify(taskData)
                });
                setMessage('Task created successfully!');
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleDelete(taskId) {
        const confirmed = window.confirm('Are you sure you want to delete this task?');

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await apiRequest(`/api/tasks/${taskId}`, {
                method: 'DELETE'
            });

            setMessage('Task deleted successfully!');

            if (editingId === taskId) {
                setEditingId(null);
                setForm(emptyForm);
            }

            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    function handleEdit(task) {
        setEditingId(task._id);

        setForm({
            title: task.title || '',
            description: task.description || '',
            nature: task.nature || '',
            pointValue: String(task.pointValue ?? '')
        });

        setError('');
        setMessage('');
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
                <main className="tasks-page">
                    <p>Loading your tasks...</p>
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
        
        <main className = "tasks-page">
            <section className = "page-heading">
                <p className = "eyebrow"> Your Karma Journey </p>
                <h1> Your Tasks </h1>
                <p> Create good actions, track deductions, and keep building your karma. </p>
            </section>

            <section className = "task-form-card">
                <h2> {editingId ? 'Edit Task' : 'Create a New Task'} </h2>

                <form onSubmit = {handleSubmit}>
                    <label htmlFor = "title"> Task Title </label>
                    <input 
                        id = "title"
                        name = "title"
                        value = {form.title}
                        onChange = {handleChange}
                        required
                        maxLength = {100}
                        
                    />

                    <label htmlFor = "description"> Description </label>
                    <textarea 
                        id = "description"
                        name = "description"
                        value = {form.description}
                        onChange = {handleChange}
                        required
                        maxLength = {500}

                    />

                    <label htmlFor = "nature"> Task Type </label>
                    <select 
                        id = "nature"
                        name = "nature"
                        value = {form.nature}
                        onChange = {handleChange}
                    >
                        <option value = "positive"> Positive Action</option>
                        <option value = "negative"> Negative Action</option>
                    </select>

                    <label htmlFor = "pointValue"> Point Value </label>
                    <input 
                        id = "pointValue"
                        name = "pointValue"
                        type = "number"
                        min = "1"
                        max = "1000"
                        step = "1"
                        value = {form.pointValue}
                        onChange = {handleChange}
                        required

                    />

                    <div className = "task-form-actions">
                        <button type = "submit">
                            {editingId ? 'Save Changes' : 'Add Task'}
                        </button>
                        {editingId && (
                                <button type = "button" onClick = {cancelEdit}>
                                    Cancel 
                                </button>
                            )}
                    </div>
                </form>

                {error && <p className = "error-message"> {error} </p>}
                {message && <p className = "success-message"> {message} </p>}
            </section>

            <section className = "task-list-section">
                <h2> Your Tasks </h2>
                {loading ? (
                    <p>Loading your tasks...</p>
                ) : tasks.length === 0 ? (
                    <p>You haven't created any tasks yet. Add your first one above!</p>
                ) : (
                    <div className="task-list">
                        {tasks.map(task => (
                          <article className="task-item" key={task._id}>
                            <div className="task-item-details">
                                <h3>{task.title}</h3>
                                <p>{task.description}</p>
                                <span className={task.points >= 0 ? 'points-positive' : 'points-negative'}>
                                    {task.points > 0 ? '+' : ''}{task.points} points
                                </span>
                            </div>

                    <div className="task-item-actions">
                        <button type="button" onClick={() => handleEdit(task)}>
                            Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(task._id)}>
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

export default Tasks;