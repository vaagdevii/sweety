// Runs before every test file (and before any app module is loaded).
process.env.NODE_ENV = 'test';
process.env.BCRYPT_ROUNDS = '4'; // fast hashing in tests
process.env.REDIS_URL = ''; // tests run without Redis unless a test opts in
