const redis=require('redis')

const redisClient = redis.createClient({
    username: 'default',
    password: '9gpSO1axx9Q5QWOKJ3owi0cA9cs8ZAXw',
    socket: {
        host: 'redis-15072.c12.us-east-1-4.ec2.cloud.redislabs.com',
        port: 15072
    }
});

redisClient.on('error', err => console.log('Redis Client Error', err));

// await client.connect();

// await client.set('foo', 'bar');
// const result = await client.get('foo');
// console.log(result)  // >>> bar

module.exports=redisClient;