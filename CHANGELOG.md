# Changelog

이 프로젝트는 [Semantic Versioning](https://semver.org/lang/ko/)을 따릅니다.
This project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.5.0] - 2026-12-01

### Changed

- **OpenTelemetry SDK를 3.x로 올렸습니다.** 안정 패키지는 3.1.1, 실험 패키지는 0.301.2입니다. 지원이 중단된 `@opentelemetry/sdk-trace-node`와 `@opentelemetry/sdk-trace-base`는 `@opentelemetry/sdk-trace`로 바꿨고, 로그 API는 `@opentelemetry/api`의 것을 씁니다 (`@opentelemetry/api-logs` 의존성 제거).
- **필요한 `@opentelemetry/api` 버전이 1.10 이상으로, Node.js 버전이 22.15 이상으로 올라갔습니다.** 올릴 때 `npm install @opentelemetry/api@^1.10.0`을 함께 실행하세요.
- **Sentry 10 이하와의 조합은 지원하지 않습니다.** Sentry 10 이하는 SDK 2.x와 1.10 미만의 api를 요구합니다. Sentry 10 이하를 유지해야 한다면 0.4.x에 머무르세요. Sentry 11 이상은 별도 설정 없이 함께 동작하며, 사용 방법은 README의 "Sentry와 함께 쓰기"에 있습니다.
- `initObservability`의 공개 옵션과 반환 값은 바뀌지 않습니다. `sampler`·`spanProcessors` 옵션에 SDK 2.x의 구현을 직접 만들어 전달하던 코드는 `@opentelemetry/sdk-trace` 3.x의 것으로 바꿔야 합니다.

### Added

- Express 라우트 계측을 기본으로 등록합니다. Express(NestJS의 Express 어댑터 포함)를 사용하면 서버 스팬의 이름이 `GET`에서 `GET /users/:id`로 바뀌고 `http.route` 속성이 채워집니다. 미들웨어·라우터·핸들러마다 스팬을 만들지는 않습니다. `extraInstrumentations`에 `ExpressInstrumentation`을 직접 넣고 있었다면 빼세요.
- CI: 패키지 스모크 테스트가 실제 Express 앱에 요청을 보내 서버 스팬의 이름과 `http.route`를 확인합니다.

## [0.4.0] - 2026-12-01

### Added

- `initObservability`의 `spanProcessors`, `propagator`, `contextManager` 옵션: 다른 SDK의 구성 요소를 otel-kit의 `TracerProvider`에 함께 등록할 수 있습니다. Sentry처럼 OpenTelemetry로 트레이스를 수집하는 SDK와 함께 초기화하면 전역 등록이 충돌해 한쪽 트레이스가 전달되지 않던 문제를 이 옵션으로 해결할 수 있습니다. 사용 방법은 README의 "Sentry와 함께 쓰기"에 있습니다.

### Changed

- OpenTelemetry SDK를 2.x 계열의 최신 패치 버전으로 올렸습니다. 안정 패키지는 2.12.1, 실험 패키지는 0.223.2, `@opentelemetry/semantic-conventions`는 1.45.0, `@opentelemetry/winston-transport`는 0.34.0입니다. 필요한 `@opentelemetry/api` 버전(1.9.x)과 공개 API는 바뀌지 않습니다.

## [0.3.1] - 2026-11-23

### Fixed

- HttpInstrumentation 이 아닌 계측이 만든 스팬에는 쿼리 문자열 값이 그대로 남던 문제를 고쳤습니다. NestJS 계측은 컨트롤러 스팬에 요청 URL 을 `url.full` 로 복사하는데, 0.3.0 은 HttpInstrumentation 의 훅으로만 가려 이 스팬을 놓쳤습니다. 이제 span processor 로 가려, 어떤 계측이 만든 스팬이든 시작할 때 실린 URL 속성에 적용됩니다. CLIENT 스팬은 나가는 요청, 그 밖의 스팬은 들어오는 요청의 방식을 따릅니다.

## [0.3.0] - 2026-11-23

### Changed

- **HTTP 스팬의 쿼리 문자열 값을 기본으로 가립니다.** 지금까지는 HttpInstrumentation 기본 동작 그대로 나가는 요청의 `url.full`과 들어오는 요청의 `url.query`에 쿼리 값이 실렸습니다 (OAuth `client_secret`, 쿼리로 보내는 계좌번호 등). 이제 나가는 요청은 모든 값을, 들어오는 요청은 민감한 이름의 값만 `REDACTED`로 바꿉니다. 키 이름은 남습니다. 예전처럼 두려면 `httpQueryRedaction: { outgoing: 'none', incoming: 'none' }`을 넘깁니다.

### Added

- `initObservability`의 `httpQueryRedaction` 옵션: 방향별 방식(`all` · `sensitive` · `none`), 추가 민감 키(`extraSensitiveKeys`), 가리지 않을 키(`allowedKeys`).
- `redactUrlQuery`, `redactQueryString`, `DEFAULT_QUERY_SENSITIVE_KEYS`: 앱이 직접 남기는 로그의 URL에 같은 규칙을 적용할 수 있습니다.
- CI: 패키지 스모크 테스트가 실제 HTTP 요청을 보내, 내보낸 트레이스에 쿼리의 비밀 값이 남지 않는지 확인합니다.

## [0.2.1] - 2026-11-23

### Fixed

- `moduleResolution`이 `node10`인 프로젝트(`module: commonjs`의 기본값, NestJS 기본 tsconfig)에서 `import ... from '@cloudjun/otel-kit'`가 TS2307로 실패하던 문제를 고쳤습니다. `typesVersions`의 와일드카드(`"*": ["dist/*"]`)가 루트 진입점의 타입 경로(`dist/index.d.ts`)까지 다시 매핑해 `dist/dist/index.d.ts`를 찾고 있었습니다. 와일드카드를 지우고 `nest`와 `register`만 남겼습니다. 런타임 동작은 바뀌지 않습니다.

### Added

- CI: 패키지 스모크 테스트가 세 진입점의 타입을 `moduleResolution` `node10`과 `node16` 양쪽에서 검사합니다.

## [0.2.0] - 2026-09-04

### Changed

- 패키지 이름을 `@cloudjun/otel-kit`으로 변경했습니다. npm 계정 스코프에 맞춘 것으로, GitHub 저장소 주소는 그대로입니다.
- OpenTelemetry SDK를 2.x 계열로 올리고 Node.js 지원 범위를 22 이상으로 조정했습니다.
- 표준 OTEL 환경 변수, 신호별 활성화, 리소스 감지, 샘플러 설정을 지원합니다.
- HTTP 로거의 기본값을 본문·쿼리·클라이언트 IP 비수집으로 변경했습니다.
- 프록시 전달 헤더는 `trustedProxyCount`를 명시한 경우에만 신뢰합니다.
- CI와 npm Trusted Publishing 워크플로를 Node.js 22/24 및 npm 11 기준으로 갱신했습니다.
- `@opentelemetry/api`는 전역 레지스트리 단일 인스턴스를 보장하기 위해 peer dependency로 선언합니다.
- NestJS 진입점이 쓰는 `rxjs`를 optional peer dependency로 명시합니다.
- GitHub Actions를 커밋 SHA로 고정합니다.
- 샘플러·메트릭 주기·프로토콜 검증을 전역 provider 등록 전에 끝내, 잘못된 설정으로 실패해도 절반만 등록된 전역 상태가 남지 않습니다.
- HTTP 로거 크기 제한 옵션을 요청 시점이 아니라 미들웨어 생성 시점에 검증합니다.

### Added

- `@cloudjun/otel-kit/register` 사전 로드 진입점
- `captureError`, `recordErrorOnSpan`, `runWithSpan` 오류·백그라운드 작업 계측 도우미
- NestJS용 `OtelErrorInterceptor`
- 종료와 강제 플러시를 포함한 관측성 핸들 및 실제 활성 신호 정보
- CI: 실제 tarball 을 설치해 진입점을 검증하는 패키지 스모크 테스트(`scripts/smoke-package.sh`), 커버리지 요약·아티팩트, CodeQL 코드 스캔, 태그 푸시 시 GitHub Release 자동 생성
- 초기화된 핸들을 조회하는 `getObservability`. Winston transport 헬퍼가 이를 통해 `enableLogs: false` 같은 옵션까지 반영합니다.

### Fixed

- `OTEL_METRIC_EXPORT_INTERVAL`(또는 `metricExportIntervalMs`)만 30초보다 짧게 설정하면 기본 timeout(30초)이 interval을 초과해 시작 시 `RangeError`가 나던 문제를 수정했습니다. timeout을 명시하지 않으면 interval에 맞춰 자동으로 줄어듭니다.

### Docs

- 로고와 배너(`assets/`), 영어·한국어 README(`README.md`, `README.ko.md`)
- 기여 가이드, 보안 정책(영어·한국어), 이슈·PR 템플릿, Dependabot 설정
- 로컬 OpenTelemetry Collector와 함께 실행하는 `examples/basic` 예제

### Security

- 순환 참조, getter 예외, 과도한 중첩 및 큰 문자열을 방어하는 제한형 로그 직렬화
- 지원하지 않는 OTLP 프로토콜과 잘못된 샘플러·프록시 설정의 조기 실패

## [0.1.0] - 2026-09-03

### Added

- 트레이스·로그·메트릭 OTLP/HTTP 부트스트랩
- Winston OpenTelemetry transport
- HTTP 요청 로거, 클라이언트 IP 및 NestJS 실 IP 미들웨어
- 오류 로그 레코드와 trace context 도우미
