import { inngest } from './client.js';

export const helloWorld = inngest.createFunction(
    { id: 'hello-world' },
    { event: 'test/hello.world' },

    async ({ event, step }) => {
        console.log(`FUNCTION TRIGGERED WITH <EVENT>: ${event.name}`);
        console.log(`FUNCTION TRIGGERED WITH <EVENT DATA>: ${event.data}`);

        // step 1 Greeting
        const greeting = await step.run('create-greeting', async () => {
            const name = event.data.name ?? 'World';
            const message = `Hello ${name}: Welcome to inngest`;
            console.log('👋🏻 Created greeting: ', message);
            return message;
        });

        console.log('Waiting for 2 seconds...');
        await step.sleep('short-delay', '2s');

        await step.run('log-completion', async () => {
            console.log('👋🏻 Function completed successfully');
            return {
                completed: true,
            };
        });

        return {
            message: greeting,
            timeStamp: new Date().toISOString(),
            eventId: event.id,
        };
    }
);

export const multiStepDemo = inngest.createFunction(

    { id: 'multi-step-demo' },
    { event: 'demo/multistep' },

    async ({ event, step }) => {

        const step1Result = await step.run('fetch-data', async () => {
            console.log(`Fetching data...`);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            return {
                data: 'Important Data',
                userId: event.data.userId,
            };
        });

        console.log(`STEP 1 COMPLETED: `, step1Result);

        const step2Result = await step.run('process-data', async () => {
            console.log(`Processing data...`);
            return {
                processed: true,
                originalData: step1Result.data,
                processedAt: Date.now(),
            };
        });

        console.log(`STEP 1 COMPLETED: `, step2Result);

        console.log(`Waiting for 3 seconds...`);
        await step.sleep('await-before-final', '3s');

        const step3Result = await step.run('save-result', async () => {
            console.log(`Step3: Saving data...`);
            return {
                saved: true,
                location: "database",
                savedAt: Date.now()
            }
        });

        console.log(`STEP 1 COMPLETED: `, step3Result);

        return {
            message: "Multi step workflow completed",
            results: {
                step1: step1Result,
                step2: step2Result,
                step3: step3Result,
            }
        }
    }
);
