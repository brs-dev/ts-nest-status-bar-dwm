import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SchedulerRegistry } from '@nestjs/schedule';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
    snapshot: false,
  });

  const shutdown = async () => {
    try {
      console.log('\n Завершение работы приложения...');

      const schedulerRegistry = app.get(SchedulerRegistry);
      const intervals = schedulerRegistry.getIntervals();

      console.log(`Останавливаем ${intervals.length} интервалов:`, intervals);
      intervals.forEach((intervalName) => {
        schedulerRegistry.deleteInterval(intervalName);
        console.log(`Остановлен интервал: ${intervalName}`);
      });

      await execAsync('xsetroot -name "Arch Linux"');
      await app.close();

      console.log('Приложение успешно завершено');
      process.exit(0);
    } catch (error) {
      console.error('Ошибка при завершении работы:', error);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => {
    void shutdown();
  });

  process.on('SIGTERM', () => {
    void shutdown();
  });

  console.log('Нажмите Ctrl+C для остановки');
}

bootstrap().catch((error) => {
  console.error('Ошибка при запуске приложения:', error);
  process.exit(1);
});
