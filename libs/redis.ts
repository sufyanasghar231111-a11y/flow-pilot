
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL!)

redis.on('connect', () => {
    console.log('connect')
})

redis.on('error', (error) =>{
    console.log('disconnect', error);
})

export default redis