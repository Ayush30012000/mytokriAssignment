const URL = 'http://localhost:3000';

async function run() {
    try {
        console.log('--- Starting Verification ---');

        // 1. Register
        console.log('\n1. Registering User...');
        const regRes = await fetch(`${URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'testuser2', email: 'test2@test.com', password: 'password123' })
        });
        const regData = await regRes.json();
        console.log('Register Status:', regRes.status);
        if (regRes.status === 400 && regData.message === 'User already exists') {
            console.log('User already exists, proceeding to login...');
        } else if (regRes.status !== 201) {
            console.error('Registration failed', regData);
            return;
        }

        // 2. Login
        console.log('\n2. Logging in...');
        const loginRes = await fetch(`${URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'test2@test.com', password: 'password123' })
        });
        const loginData = await loginRes.json();
        if (!loginData.token) {
            console.error('Login failed', loginData);
            return;
        }
        const token = loginData.token;
        console.log('Login Successful, Token received.');

        // 3. Create Task A
        console.log('\n3. Creating Task A (Base)...');
        const taskARes = await fetch(`${URL}/api/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title: 'Task A', priority: 'High' })
        });
        const taskA = await taskARes.json();
        console.log('Task A Created:', taskA._id);

        // 4. Create Task B (Depends on A)
        console.log('\n4. Creating Task B (Depends on A)...');
        const taskBRes = await fetch(`${URL}/api/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title: 'Task B', priority: 'Medium', dependencies: [taskA._id] })
        });
        const taskB = await taskBRes.json();
        console.log('Task B Created:', taskB._id);

        // 5. Try to Complete Task B (Should Fail)
        console.log('\n5. Attempting to complete Task B (Should fail)...');
        const failRes = await fetch(`${URL}/api/todos/${taskB._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'Completed' })
        });
        const failData = await failRes.json();
        console.log('Update Status:', failRes.status);
        console.log('Message:', failData.message);
        if (failRes.status === 400) {
            console.log('SUCCESS: Blocked correctly.');
        } else {
            console.error('FAILURE: Should have been blocked.');
        }

        // 6. Complete Task A
        console.log('\n6. Completing Task A...');
        await fetch(`${URL}/api/todos/${taskA._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'Completed' })
        });
        console.log('Task A Completed.');

        // 7. Complete Task B (Should Success)
        console.log('\n7. Attempting to complete Task B (Should success)...');
        const successRes = await fetch(`${URL}/api/todos/${taskB._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'Completed' })
        });
        console.log('Update Status:', successRes.status);
        if (successRes.status === 200) {
            console.log('SUCCESS: Task B completed.');
        } else {
            console.error('FAILURE: Could not complete Task B.');
        }

        // 8. Check Activity Log
        console.log('\n8. Checking Activity Log...');
        const logRes = await fetch(`${URL}/api/activity`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const logs = await logRes.json();
        console.log(`Found ${logs.length} activity logs.`);
        logs.forEach(l => console.log(`- ${l.action} : ${l.timestamp}`));

        console.log('\n--- Verification Complete ---');

    } catch (err) {
        console.error('Verification Error:', err);
    }
}

run();
