import { Inngest } from 'inngest';

const inngest = new Inngest({ id: 'hello-world-app' });

const helloFunction = inngest.createFunction(
    { id: 'hello-world' },
    { event: 'test/hello' },

    async ({ event, step }) => {
        console.log(`Hello from Inngest`);
        console.log(`event received: ${event.name}`);
        console.log(`event data: ${event.data}`);

        return {
            message: `Hello ${event.name || 'Hello World'}`,
            receivedAt: new Date().toISOString(),
        };
    }
);

console.log('✅ function created:', helloFunction.id());

const multiStepFunction = inngest.createFunction(
    { id: 'multistepdemo' },
    { event: 'demo/multisteps' },

    async ({ event, step }) => {

        //NOTE: step:1 First Task
        const response1 = await step.run(
            'step-1 done successfully',
            async () => {
                console.log(`Executing Step 1...`);
                return {
                    data: 'Result from step-1',
                };
            }
        );

        console.log(`STEP 1 COMPELETED:`, response1);


        //NOTE: step:2 Second Task <sleep for 5 ses>: optional
        await step.sleep('wait-a-bit', '5s');
        console.log(`STEP 2 COMPELETED`);


        //NOTE: step:3 Third Task
        const response2 = await step.run('step-3', async () => {
            console.log(`Executing Step 3...`);
            return {
                data: 'Result form step 3',
                previous: response1,
            };
        });

        console.log(`STEP 3 COMPELETED: `, response2);

        return {
            message: "multi step workflow completed",
            results: [response1, response2]
        }
    }
);

console.log(`✅ Multi step function created: ${multiStepFunction.id()}`)
