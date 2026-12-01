import { context, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { TracerProvider } from '@opentelemetry/sdk-trace';

/**
 * 테스트용 provider 를 전역에 등록한다.
 * SDK 3.x 의 `TracerProvider` 에는 `register()` 가 없어서 context manager 와 provider 를 직접 등록한다.
 *
 * @param provider 전역으로 쓸 tracer provider
 */
export function registerProvider(provider: TracerProvider): void {
  const contextManager = new AsyncLocalStorageContextManager();
  contextManager.enable();
  context.setGlobalContextManager(contextManager);
  trace.setGlobalTracerProvider(provider);
}
