const express = require('express');
const {MongoClient, ObjectId} = require('mongodb');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(express.json());
app.use(cors({origin: 'http://localhost:5173', credentials: true}));
app.use(session({
    secret: process.env.SESSION_SECRET || 'development_only_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 1000 * 60 * 60}
}));

const uri = "mongodb://localhost:27017";    
const client = new MongoClient(uri);

let db;

async function connectToDatabase() {
    await client.connect();
    db = client.db("myKarmaTrackerDB");

    await db.collection('users').createIndex({ usernameKey: 1}, { unique: true });
    console.log("Connected to the database successfully");
}

app.get('/', (req, res) => {
    console.log("A get request was made");
    res.send('Hello World! Welcome to my Karma Tracker!');
});

app.put('/update', (req, res) => {
    console.log("A put request was made");
    res.send('Update request received!');
});

app.post('/api/users/register', async(req, res) => {
    try {
        const {username, password} = req.body ?? {};

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const cleanUsername = username.trim();
        
        if (cleanUsername.length < 3 || cleanUsername.length > 30) {
            return res.status(400).json({ message: 'Username must be between 3 and 30 characters long' });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters long' });
        }

        const existingUser = await db.collection('users').findOne({ usernameKey: cleanUsername.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ message: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = {
            username: cleanUsername,
            usernameKey: cleanUsername.toLowerCase(),
            password: hashedPassword,
            dateCreated: new Date()
        };

        await db.collection('users').insertOne(newUser);
        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error("Error registering user:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/users/login', async(req, res) => {
    try {
        const {username, password} = req.body ?? {};

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }
        const cleanUsername = username.trim();

        const user = await db.collection('users').findOne({ usernameKey: cleanUsername.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        req.session.userId = user._id.toString();
        return res.status(200).json({ message: 'Login successful' });

    } catch (error) {
        console.error("Error logging in user:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/users/me', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const user = await db.collection('users').findOne({ _id: new ObjectId(req.session.userId) });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            id: user._id.toString(),
            username: user.username,
            usernameKey: user.usernameKey,
            dateCreated: user.dateCreated
        });
    } catch (error) {
        console.error("Error fetching current user:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/users/logout', async(req, res) => {
    try {
        req.session.destroy((err) => {
            if (err) {
                console.error("Error logging out user:", err);
                return res.status(500).json({ message: 'Logout failed' });
            }

            res.clearCookie('connect.sid');

            return res.status(200).json({ message: 'Logout successful' });
        });
    } catch (error) {
        console.error("Error logging out user:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

function validateTaskInput(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return {error: 'Invalid task information'};
    }

    const {title, description, nature, pointValue} = body;

    if (typeof title !== 'string' || typeof description !== 'string' || typeof nature !== 'string') {
        return {error: 'Title, description, and nature must be strings'};
    }

    if (typeof pointValue !== 'number' || !Number.isInteger(pointValue) || pointValue < 1 ||pointValue > 1000) {
        return {error: 'Point value must be an integer between 1 and 1000'};
    }

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanNature = nature.trim().toLowerCase();

    if (cleanTitle === '' || cleanDescription === '') {
        return {error: 'Title and description cannot be empty'};
    }

    if (!['positive', 'negative'].includes(cleanNature)) {
        return {error: 'Nature must be either "positive" or "negative"'};
    }

    return {value: {title: cleanTitle, description: cleanDescription, nature: cleanNature, pointValue: pointValue}};
}

app.post('/api/tasks', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }
    
    const validation = validateTaskInput(req.body);

    if (validation.error) {
        return res.status(400).json({ message: validation.error });
    }

    const {title, description, nature, pointValue} = validation.value;

    const newTask = {
        userId: new ObjectId(req.session.userId),
        title: title,
        description: description,
        nature: nature,
        type: nature === 'positive' ? 'earned' : 'deducted',
        pointValue: pointValue,
        points: nature === 'positive' ? pointValue : -pointValue,
        dateCreated: new Date(),
    };

    await db.collection('tasks').insertOne(newTask);
    return res.status(201).json({ message: 'Task created successfully', task: newTask });
    } catch (error) {
        console.error("Error creating task:");
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/tasks', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }
    const tasks = await db.collection('tasks').find({ userId: new ObjectId(req.session.userId) }).sort({ dateCreated: -1 }).toArray();
        return res.status(200).json(tasks);
    } catch (error) {
        console.error("Error fetching tasks:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.put('/api/tasks/:id', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const validation = validateTaskInput(req.body);

        if (validation.error) {
            return res.status(400).json({ message: validation.error });
        }

        const {title, description, nature, pointValue} = validation.value;

        const updatedTask = {
            title: title,
            description: description,
            nature: nature,
            type: nature === 'positive' ? 'earned' : 'deducted',
            pointValue: pointValue,
            points: nature === 'positive' ? pointValue : -pointValue,
            dateUpdated: new Date()
        }

        const taskId = req.params.id;

        if (!ObjectId.isValid(taskId)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const result = await db.collection('tasks').updateOne(
            {_id: new ObjectId(req.params.id), userId: new ObjectId(req.session.userId)},
            {$set: updatedTask}
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }
        
        const task = await db.collection('tasks').findOne({_id: new ObjectId(taskId), userId: new ObjectId(req.session.userId)});

        return res.status(200).json({ message: 'Task updated successfully', task: task });
    } catch (error) {
        console.error("Error updating task:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.delete('/api/tasks/:id', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }
        const taskId = req.params.id;

        if (!ObjectId.isValid(taskId)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const result = await db.collection('tasks').deleteOne({ _id: new ObjectId(taskId), userId: new ObjectId(req.session.userId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        return res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error("Error deleting task:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/points', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const tasks = await db.collection('tasks').find({ userId: new ObjectId(req.session.userId) }).toArray();
        const totalPoints = tasks.reduce((sum, task) => sum + task.points, 0);
        return res.status(200).json({ message: 'Total points calculated', totalPoints: totalPoints });
    } catch (error) {
        console.error("Error calculating points:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/points/summary', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const tasks = await db.collection('tasks').find({ userId: new ObjectId(req.session.userId) }).toArray();
        const totalPoints = tasks.reduce((sum, task) => sum + task.points, 0);
        const positivePoints = tasks.filter(task => task.nature === 'positive').reduce((sum, task) => sum + task.points, 0);
        const negativePoints = tasks.filter(task => task.nature === 'negative').reduce((sum, task) => sum + Math.abs(task.points), 0);

        return res.status(200).json({
            message: 'Points summary calculated',
            totalPoints: totalPoints,
            positivePoints: positivePoints,
            negativePoints: negativePoints
        });
    } catch (error) {
        console.error("Error calculating points summary:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

function getRewards(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return {error: 'Invalid rewards information'};
    }

    const {rewardName, rewardDescription, rewardCost} = body;

    if (typeof rewardName !== 'string' || typeof rewardDescription !== 'string') {
        return {error: 'Reward name and description must be strings'};
    }

    if (typeof rewardCost !== 'number' || rewardCost <= 0) {
        return {error: 'Reward cost must be a positive number'};
    }

    const cleanRewardName = rewardName.trim();
    const cleanRewardDescription = rewardDescription.trim();
    const cleanRewardCost = Math.abs(rewardCost);

    if (cleanRewardName === '' || cleanRewardDescription === '') {
        return {error: 'Reward name and description cannot be empty'};
    }

    if (cleanRewardCost <= 0) {
        return {error: 'Reward cost must be a positive number'};
    }

    return {value: {rewardName: cleanRewardName, rewardDescription: cleanRewardDescription, rewardCost: cleanRewardCost}};
}

app.post('/api/rewards', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const validation = getRewards(req.body);

        if (validation.error) {
            return res.status(400).json({ message: validation.error });
        }

        const {rewardName, rewardDescription, rewardCost} = validation.value;

        const newReward = {
            userId: new ObjectId(req.session.userId),
            rewardName: rewardName,
            rewardDescription: rewardDescription,
            rewardCost: rewardCost,
            dateCreated: new Date(),
        };

        await db.collection('rewards').insertOne(newReward);
        return res.status(201).json({ message: 'Reward created successfully', reward: newReward });
    } catch (error) {
        console.error("Error creating reward:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/rewards', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const rewards = await db.collection('rewards').find({ userId: new ObjectId(req.session.userId) }).sort({ dateCreated: -1 }).toArray();
        return res.status(200).json(rewards);
    } catch (error) {
        console.error("Error fetching rewards:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.put('/api/rewards/:id', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const validation = getRewards(req.body);

        if (validation.error) {
            return res.status(400).json({ message: validation.error });
        }

        const {rewardName, rewardDescription, rewardCost} = validation.value;

        const updatedReward = {
            rewardName: rewardName,
            rewardDescription: rewardDescription,
            rewardCost: rewardCost,
            dateUpdated: new Date()
        };

        await db.collection('rewards').updateOne(
            { _id: new ObjectId(req.params.id), userId: new ObjectId(req.session.userId) },
            { $set: updatedReward }
        );

        return res.status(200).json({ message: 'Reward updated successfully', reward: updatedReward });
    } catch (error) {
        console.error("Error updating reward:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.delete('/api/rewards/:id', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const result = await db.collection('rewards').deleteOne({ _id: new ObjectId(req.params.id), userId: new ObjectId(req.session.userId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Reward not found' });
        }

        return res.status(200).json({ message: 'Reward deleted successfully' });
    } catch (error) {
        console.error("Error deleting reward:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/rewards/redeem/:id', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const rewardId = req.params.id;

        if (!ObjectId.isValid(rewardId)) {
            return res.status(400).json({ message: 'Invalid reward ID' });
        }

        const reward = await db.collection('rewards').findOne({ _id: new ObjectId(rewardId), userId: new ObjectId(req.session.userId) });
        
        if (!reward) {
            return res.status(404).json({ message: 'Reward not found' });
        }

        const tasks = await db.collection('tasks').find({ userId: new ObjectId(req.session.userId) }).toArray();
        const totalPoints = tasks.reduce((sum, task) => sum + task.points, 0);

        if (totalPoints < reward.rewardCost) {
            return res.status(400).json({ message: 'Not enough points to redeem this reward' });
        }

        const redeemedReward = {
            userId: new ObjectId(req.session.userId),
            rewardName: reward.rewardName,
            rewardDescription: reward.rewardDescription,
            rewardCost: reward.rewardCost,
            dateRedeemed: new Date(),
        };

        await db.collection('redeemedRewards').insertOne(redeemedReward);

        await db.collection('tasks').insertOne({
            userId: new ObjectId(req.session.userId),
            title: `Redeemed reward: ${reward.rewardName}`,
            description: `Redeemed reward: ${reward.rewardDescription}`,
            nature: 'negative',
            type: 'deducted',
            pointValue: reward.rewardCost,
            points: -reward.rewardCost,
            dateCreated: new Date(),
        });

        return res.status(200).json({ message: 'Reward redeemed successfully', redeemedReward: redeemedReward });
    } catch (error) {
        console.error("Error redeeming reward:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/rewards/redeemed', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const redeemedRewards = await db.collection('redeemedRewards').find({ userId: new ObjectId(req.session.userId) }).sort({ dateRedeemed: -1 }).toArray();
        return res.status(200).json(redeemedRewards);
    } catch (error) {
        console.error("Error fetching redeemed rewards:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/api/rewards/summary', async(req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Not logged in' });
        }

        const redeemedRewards = await db.collection('redeemedRewards').find({ userId: new ObjectId(req.session.userId) }).toArray();
        const totalRedeemedRewards = redeemedRewards.length;
        const totalPointsSpent = redeemedRewards.reduce((sum, reward) => sum + reward.rewardCost, 0);

        return res.status(200).json({
            totalRedeemedRewards,
            totalPointsSpent
        });
    } catch (error) {
        console.error("Error fetching reward summary:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

async function startServer() {
    try {
        await connectToDatabase();
        app.listen(port, () => {
            console.log("Now listening on port " + port);
        });
    } catch (error) {
        console.error("Error starting server:", error);
    }
}

startServer();