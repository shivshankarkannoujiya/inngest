import express from 'express';
import { serve } from 'inngest/express';
import { inngest } from './inngest/client.js';
import { helloWorld, multiStepDemo } from './inngest/functions.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));

app.use((req, _, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// NOTE: Middleware for starting the inngest-server
app.use(
    '/api/inngest',
    serve({
        client: inngest,
        functions: [helloWorld, multiStepDemo],
    })
);

app.get('/', (_, res) => {
    res.status(200).json({
        status: 'healthy',
        message: 'Express + Inngest server running',
        endpoints: {
            inngest: '/api/inngest',
            test: '/test',
            testmulti: '/test-multi',
        },
    });
});

app.post('/test', async (req, res) => {
    try {
        console.log('Sending test event...');
        const { ids } = await inngest.send({
            name: 'test/hello.world',
            data: {
                name: req.body.name || 'World',
                timestamp: new Date().toISOString(),
            },
        });

        console.log('Event send with ID: ', ids[0]);

        res.status(200).json({
            mesaage: 'Event sent successfully',
            eventId: ids[0],
            tip: 'check http://localhost:8288 to see function execution',
        });
    } catch (error) {
        console.log('❌ Error sending event:', error);
        return res.status(500).json({
            error: 'Failed to send event',
            details: error instanceof Error ? error.message : 'Unknown error',
        });
    }
});

app.post("/test/test-multi", async (req, res) => {
    try {
        
        console.log("Sending multi part demo event...")
        const { ids } = await inngest.send({
            name: 'demo/multistep',
            data: {
                userId: req.body.userId ?? "user123",
                action: "demo"
            }
        });

        console.log("Event sent with ID: ", ids[0])

        res.status(200).json({
            message: 'Multi-step event sent successfully',
            eventId: ids[0],
            tip: 'check http://localhost:8288 to see function execution',
        });

    } catch (error) {
        console.error("❌ Error sending event: ", error);
        return res
            .status(500)
            .json({
                error: "Failed to send event",
                message: error instanceof Error ? error.message : "Unknown error"
            })
    }
})

app.listen(PORT, () => {
    console.log(`"\n` + '='.repeat(60));
    console.log('🚀 Express + Inngest Server Started');
    console.log('='.repeat(60));
    console.log(`✅ Server: http://localhost:${PORT}`);
    console.log(`⚙️ inngest endpoint: http://localhost:${PORT}/api/inngest`);
    console.log(`🔥 inngest Dev UI: http://localhost:8288`);
    console.log('='.repeat(60));
    console.log('\n');
});
