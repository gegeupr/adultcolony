import pino from 'pino';

// pino-pretty formats every line for a human reading a terminal — useful in
// dev, but in production it adds CPU overhead per log line and produces
// unstructured text instead of JSON, which breaks log aggregation/querying.
const isProduction = process.env.NODE_ENV === 'production';

const logger = pino(
  isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
          },
        },
      }
);

export { logger };
