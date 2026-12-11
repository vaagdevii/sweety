const { app, request, pool, resetDb, signUp } = require('../helpers');

beforeEach(resetDb);
afterEach(() => jest.restoreAllMocks());
afterAll(() => pool.end());

const XML = `<nlmSearchResult><list><document url="https://medlineplus.gov/hyperglycemia.html">
<content name="title">Hyperglycemia</content>
<content name="FullSummary">What is hyperglycemia?&lt;p&gt;Hyperglycemia means high blood glucose.&lt;/p&gt;What are the symptoms of hyperglycemia?&lt;ul&gt;&lt;li&gt;Feeling thirsty&lt;/li&gt;&lt;/ul&gt;</content>
</document></list></nlmSearchResult>`;

describe('GET /api/learn/:topic', () => {
  test('returns a MedlinePlus card (and caches it)', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(XML, { status: 200 }));
    const { auth } = await signUp();

    const res = await auth(request(app).get('/api/learn/high'));
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      key: 'high',
      title: 'Hyperglycemia',
      summary: 'Hyperglycemia means high blood glucose.',
      symptoms: ['Feeling thirsty'],
      url: 'https://medlineplus.gov/hyperglycemia.html',
    });

    await auth(request(app).get('/api/learn/high'));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  test('responds with null instead of failing when MedlinePlus is down', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('network down'));
    const { auth } = await signUp();
    const res = await auth(request(app).get('/api/learn/low'));
    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
  });

  test('rejects unknown topics and anonymous users', async () => {
    const { auth } = await signUp();
    expect((await auth(request(app).get('/api/learn/cookies'))).status).toBe(400);
    expect((await request(app).get('/api/learn/low')).status).toBe(401);
  });
});
