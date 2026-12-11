<p align="center">
  <a href="#pawmew--trusted-pet-sitting-agency-platform"><strong>English</strong></a> ·
  <a href="#pawmew--nền-tảng-kết-nối-bảo-mẫu-chăm-sóc-thú-cưng"><strong>Tiếng Việt</strong></a>
</p>

# PawMew — Trusted Pet Sitting Agency Platform

A modern web platform connecting busy pet owners with verified, trustworthy pet sitters—combining safe booking, live care tracking, and reliable payments in one place.

---

## Description

Finding someone trustworthy to care for a beloved dog or cat while traveling or working long hours is a common challenge for urban pet owners. At the same time, animal lovers with pet-care experience often lack a professional, transparent channel to offer their services.

**PawMew** solves this problem by operating as an **intermediary pet-sitting agency**—similar to how Grab or Airbnb connects passengers and hosts, but tailored specifically for pet care:

* **For Pet Owners (Customers):** Browse verified pet sitters by location and service type (overnight boarding, dog walking, grooming, or home drop-ins), store each pet's health and vaccination profile once for easy re-booking, track daily care photo logs in real time, and pay safely through agency-protected transactions.
* **For Pet Sitters (Partners):** Build a verified professional profile (KYC), set custom pricing and daily capacity limits, view incoming booking requests, log care updates for pet owners, and track earnings transparently.
* **For Guests & Pet Lovers:** Explore a public Pet Care Knowledge Hub organized by animal categories (dogs, cats, birds, small pets) and register as either a Customer or a Pet Sitter.

**How it is engineered (for technical reviewers & recruiters):**  
Under the hood, PawMew is built with a **Microservices architecture**—meaning the system is organized into independent specialized "departments" rather than one giant monolithic block. If the email notification system slows down, customers can still search, book, and manage pets smoothly without interruption:

* **Web Interface (`frontend` — Port `3000`):** Built with **Next.js 16, React 19, and Tailwind CSS 4** for a fast, responsive user experience.
* **Front Door & Directory (`api-gateway :8080`, `discovery-sever :8761`):** **Spring Cloud Gateway (WebFlux)** acts as the single secure entry point, while **Netflix Eureka** automatically keeps track of all running services.
* **Four Independent Business Services (Java 21 LTS & Spring Boot 4):**
  * `identity-pet-service` (`:8081`) — User accounts, sitter verification (KYC), pet profiles, animal categories, and news articles (backed by **PostgreSQL** + **Redis** caching).
  * `booking-service` (`:8082`) — Multi-service bookings, sitter daily schedules, care logs, and customer reviews (communicating reliably via **OpenFeign** & **Resilience4j** circuit breakers).
  * `payment-service` (`:8083`) — Agency escrow payments, commission calculation, and sitter wallets/payouts.
  * `notification-service` (`:8084`) — Asynchronous in-app alerts and automated emails powered by **RabbitMQ** and **Spring Mail**.
* **Data Isolation:** Follows the **Database-per-Service** pattern on **PostgreSQL 16** with version-controlled schema migrations (**Flyway**) and automated local demo data seeding.

---

## Getting Started

### Dependencies

Before running PawMew locally, install the following tools (compatible with **Windows 10/11**, **macOS**, and **Linux**):

* **Docker Desktop** (or Docker Engine + Docker Compose on Linux) — runs PostgreSQL, Redis, and RabbitMQ automatically with one command.
* **Java Development Kit (JDK) 21 (LTS)** — required to run the backend Spring Boot services.
* **Node.js (v20 LTS or newer)** — required to run the Next.js web interface.
* **Git** — for cloning the repository.

### Installing

1. Clone the repository to your machine:
   ```bash
   git clone https://github.com/phghuyit/Web3-Huy-Tuyet.git
   cd Web3-Huy-Tuyet
   ```

2. Start all shared infrastructure containers (PostgreSQL 16, Redis 7, Redis Commander UI, and RabbitMQ 3):
   ```bash
   docker compose -f docker-compose.infra.yml up -d
   ```
   *(The four separate microservice databases are created automatically via `init-db/init.sql` on first startup.)*

3. Compile all backend modules using the included Maven Wrapper (no separate Maven install needed):
   ```bash
   # On Linux / macOS / Git Bash
   cd pawmew
   ./mvnw clean compile -DskipTests
   ```
   ```powershell
   # On Windows PowerShell / CMD
   cd pawmew
   .\mvnw.cmd clean compile -DskipTests
   ```

4. Install frontend packages:
   ```bash
   cd ../frontend
   npm install
   ```

### Executing program

Start the components in the following order so every service registers smoothly:

* **Step 1 — Verify infrastructure containers are healthy:**
  ```bash
  docker compose -f docker-compose.infra.yml ps
  ```
* **Step 2 — Start the Service Registry (`discovery-sever` on port `8761`) first:**
  ```bash
  cd pawmew
  ./mvnw spring-boot:run -pl discovery-sever
  ```
  Wait until the Eureka Dashboard is reachable at `http://localhost:8761`.
* **Step 3 — Start the Core Microservices** (each in its own terminal, or directly from IntelliJ IDEA):
  ```bash
  ./mvnw spring-boot:run -pl identity-pet-service    # Port 8081 (auto-runs Flyway & seeds demo data)
  ./mvnw spring-boot:run -pl booking-service         # Port 8082
  ./mvnw spring-boot:run -pl payment-service         # Port 8083
  ./mvnw spring-boot:run -pl notification-service    # Port 8084
  ```
* **Step 4 — Start the API Gateway (`api-gateway` on port `8080`):**
  ```bash
  ./mvnw spring-boot:run -pl api-gateway
  ```
* **Step 5 — Start the Web Frontend (`frontend` on port `3000`):**
  ```bash
  cd frontend
  npm run dev
  ```
  Open your browser at `http://localhost:3000`.

* **Helpful Local Dashboards & Demo Accounts:**
  * Web App: `http://localhost:3000` | API Gateway: `http://localhost:8080`
  * Eureka Dashboard: `http://localhost:8761` | RabbitMQ UI: `http://localhost:15672` (`guest` / `guest`) | Redis Commander: `http://localhost:8085`
  * Pre-seeded demo accounts (password for all: `123456`): `admin@pawmew.vn` (Admin), `sitter.lan@pawmew.vn` (Verified Sitter), `customer.huy@pawmew.vn` (Customer).

---

## Help

Common issues and quick fixes when setting up the project:

* **Port `5432` already in use (common on Windows):** Stop any locally installed PostgreSQL Windows service before starting Docker:
  ```powershell
  Stop-Service postgresql*
  ```
* **PowerShell blocks `.\mvnw.cmd` scripts on Windows:** Allow local script execution once:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
  ```
* **Resetting databases cleanly to re-run Flyway & demo seeders:**
  ```bash
  docker compose -f docker-compose.infra.yml down -v
  docker compose -f docker-compose.infra.yml up -d
  ```
* **Check service health:**
  ```bash
  curl http://localhost:8081/actuator/health
  ```

---

## Authors

* **Phạm Hồng Gia Huy** — [@phghuyit](https://github.com/phghuyit)
* **Hồng Tuyết** — Core Contributor

---

## Version History

* **0.2** *(Current)*
  * Implemented full domain models, repositories, DTOs, mappers, CRUD services, and Flyway SQL migrations (`V1__init.sql`) for `identity-pet-service` and `booking-service`.
  * Added automated local demo data seeder (`IdentityDataSeeder`), OpenFeign client scaffolding, and Review CRUD with global exception handling.
  * Standardized all backend modules on Java 21 LTS.
* **0.1**
  * Initial project architecture setup: 6 Spring Cloud microservices, Next.js 16 frontend scaffold, and Docker Compose infrastructure (PostgreSQL, Redis, RabbitMQ).

---

## License

This project is developed for academic and portfolio purposes. Please contact the authors for licensing or reuse permissions.

---

## Acknowledgments

* [DomPizzie README Template](https://gist.github.com/DomPizzie/7a5ff55ffa9081f2de27c315f5018afc)
* [Spring Boot & Spring Cloud Documentation](https://spring.io/projects/spring-cloud)
* [Next.js Documentation](https://nextjs.org/docs)
* [Vietnam Provinces Open API](https://provinces.open-api.vn/)

<br>
<br>

---

<br>
<br>

# PawMew — Nền Tảng Kết Nối Bảo Mẫu Chăm Sóc Thú Cưng

Một nền tảng web hiện đại đóng vai trò đại lý trung gian kết nối các chủ thú cưng bận rộn với đội ngũ bảo mẫu chăm sóc thú cưng đã được xác minh — giúp đặt lịch an toàn, theo dõi tiến trình chăm sóc trực tuyến và thanh toán minh bạch trên cùng một hệ thống.

---

## Mô tả dự án

Đối với nhiều người nuôi chó, mèo tại các đô thị, việc tìm một người đáng tin cậy để gửi gắm thú cưng mỗi khi đi công tác hay du lịch luôn là nỗi lo lớn. Ở chiều ngược lại, những người yêu động vật có kỹ năng chăm sóc lại thiếu một kênh chuyên nghiệp để tiếp cận khách hàng và đảm bảo thu nhập rõ ràng.

**PawMew** ra đời như một **công ty đại lý trung gian chăm sóc thú cưng** — tương tự cách Grab hay Airbnb kết nối khách hàng và đối tác, nhưng được thiết kế chuyên biệt cho ngành thú cưng:

* **Dành cho Chủ thú cưng (Khách hàng):** Dễ dàng tìm kiếm bảo mẫu đã được kiểm duyệt theo khu vực và loại dịch vụ (trông giữ qua đêm, dắt đi dạo, tắm vệ sinh, ghé nhà cho ăn); tạo hồ sơ sức khỏe & tiêm phòng cho thú cưng một lần để tái sử dụng; xem nhật ký hình ảnh chăm sóc hàng ngày và thanh toán an toàn dưới sự bảo vệ của nền tảng.
* **Dành cho Bảo mẫu (Đối tác):** Xây dựng hồ sơ năng lực có xác minh danh tính (KYC), tự thiết lập bảng giá và giới hạn số thú nhận chăm mỗi ngày, quản lý lịch làm việc, cập nhật tiến trình chăm sóc cho khách và theo dõi thu nhập minh bạch.
* **Dành cho Khách vãng lai:** Đọc cẩm nang kiến thức chăm sóc thú cưng phân loại theo từng loài (chó, mèo, chim cảnh, thú nhỏ) và đăng ký nhanh theo vai trò Khách hàng hoặc Bảo mẫu.

**Cách hệ thống được xây dựng (dành cho nhà tuyển dụng & bộ phận kỹ thuật):**  
Thay vì gộp toàn bộ mã nguồn vào một khối khổng lồ duy nhất, PawMew áp dụng **kiến trúc Microservices** — chia hệ thống thành các "phòng ban" độc lập phối hợp với nhau. Nhờ đó, ngay cả khi bộ phận gửi email thông báo tạm chậm, khách hàng vẫn có thể lướt web, tìm bảo mẫu và đặt lịch hoàn toàn bình thường:

* **Giao diện người dùng (`frontend` — Cổng `3000`):** Xây dựng bằng **Next.js 16, React 19 và Tailwind CSS 4** mang lại trải nghiệm nhanh, thân thiện trên mọi màn hình.
* **Cổng kiểm soát & Danh bạ dịch vụ (`api-gateway :8080`, `discovery-sever :8761`):** **Spring Cloud Gateway (WebFlux)** đóng vai trò cửa ngõ bảo mật duy nhất, kết hợp **Netflix Eureka** tự động quản lý địa chỉ các dịch vụ đang chạy.
* **4 Dịch vụ nghiệp vụ cốt lõi (Java 21 LTS & Spring Boot 4):**
  * `identity-pet-service` (`:8081`) — Quản lý tài khoản, xác minh bảo mẫu (KYC), hồ sơ thú cưng, danh mục động vật và tin tức (kết hợp **PostgreSQL** + bộ nhớ đệm **Redis**).
  * `booking-service` (`:8082`) — Quản lý đơn đặt nhiều dịch vụ, lịch trống của bảo mẫu, nhật ký chăm sóc và đánh giá sau dịch vụ (gọi chéo dịch vụ an toàn bằng **OpenFeign** và bộ ngắt mạch chống lỗi **Resilience4j**).
  * `payment-service` (`:8083`) — Thanh toán tạm giữ trung gian (Escrow), tính hoa hồng nền tảng và ví rút tiền của bảo mẫu.
  * `notification-service` (`:8084`) — Thông báo trên web và gửi email tự động bất đồng bộ thông qua hàng đợi tin nhắn **RabbitMQ** và **Spring Mail**.
* **Tách biệt dữ liệu:** Áp dụng mô hình **Database-per-Service** trên **PostgreSQL 16**, quản lý phiên bản cấu trúc bảng bằng **Flyway** và tích hợp sẵn công cụ tự động nạp dữ liệu mẫu (Seeder) để chạy thử ngay lập tức.

---

## Hướng dẫn khởi chạy

### Yêu cầu hệ thống

Trước khi chạy dự án trên máy cá nhân, cần cài đặt sẵn các phần mềm sau (hỗ trợ **Windows 10/11**, **macOS** và **Linux**):

* **Docker Desktop** (hoặc Docker Engine + Docker Compose trên Linux) — tự động bật PostgreSQL, Redis và RabbitMQ chỉ bằng 1 câu lệnh.
* **Java Development Kit (JDK) 21 (LTS)** — để biên dịch và chạy các dịch vụ Backend Spring Boot.
* **Node.js (từ phiên bản 20 LTS trở lên)** — để chạy giao diện web Next.js.
* **Git** — để tải mã nguồn về máy.

### Cài đặt

1. Tải mã nguồn dự án về máy:
   ```bash
   git clone https://github.com/phghuyit/Web3-Huy-Tuyet.git
   cd Web3-Huy-Tuyet
   ```

2. Khởi động toàn bộ hạ tầng dùng chung bằng Docker (PostgreSQL 16, Redis 7, giao diện Redis Commander và RabbitMQ 3):
   ```bash
   docker compose -f docker-compose.infra.yml up -d
   ```
   *(4 cơ sở dữ liệu độc lập cho từng dịch vụ sẽ tự động được khởi tạo sẵn thông qua file `init-db/init.sql` ở lần chạy đầu tiên).*

3. Biên dịch toàn bộ các module Backend bằng Maven Wrapper có sẵn trong dự án (không cần cài Maven rời):
   ```bash
   # Trên Linux / macOS / Git Bash
   cd pawmew
   ./mvnw clean compile -DskipTests
   ```
   ```powershell
   # Trên Windows PowerShell / CMD
   cd pawmew
   .\mvnw.cmd clean compile -DskipTests
   ```

4. Cài đặt thư viện cho giao diện Frontend:
   ```bash
   cd ../frontend
   npm install
   ```

### Khởi chạy chương trình

Khởi chạy các thành phần theo đúng thứ tự dưới đây để toàn bộ hệ thống kết nối thông suốt:

* **Bước 1 — Kiểm tra các container hạ tầng đã hoạt động ổn định:**
  ```bash
  docker compose -f docker-compose.infra.yml ps
  ```
* **Bước 2 — Chạy Danh bạ dịch vụ (`discovery-sever` cổng `8761`) đầu tiên:**
  ```bash
  cd pawmew
  ./mvnw spring-boot:run -pl discovery-sever
  ```
  Đợi đến khi truy cập được bảng điều khiển Eureka tại `http://localhost:8761`.
* **Bước 3 — Chạy 4 Microservices nghiệp vụ** (mở mỗi dịch vụ ở 1 cửa sổ terminal hoặc bấm Run trong IntelliJ IDEA):
  ```bash
  ./mvnw spring-boot:run -pl identity-pet-service    # Cổng 8081 (tự chạy Flyway & nạp dữ liệu mẫu)
  ./mvnw spring-boot:run -pl booking-service         # Cổng 8082
  ./mvnw spring-boot:run -pl payment-service         # Cổng 8083
  ./mvnw spring-boot:run -pl notification-service    # Cổng 8084
  ```
* **Bước 4 — Chạy Cổng API Gateway (`api-gateway` cổng `8080`):**
  ```bash
  ./mvnw spring-boot:run -pl api-gateway
  ```
* **Bước 5 — Chạy giao diện Web (`frontend` cổng `3000`):**
  ```bash
  cd frontend
  npm run dev
  ```
  Mở trình duyệt và truy cập `http://localhost:3000`.

* **Các đường dẫn quản trị & Tài khoản dùng thử có sẵn:**
  * Ứng dụng Web: `http://localhost:3000` | API Gateway: `http://localhost:8080`
  * Eureka Dashboard: `http://localhost:8761` | Giao diện RabbitMQ: `http://localhost:15672` (`guest` / `guest`) | Giao diện Redis: `http://localhost:8085`
  * Tài khoản mẫu tự nạp (mật khẩu chung `123456`): `admin@pawmew.vn` (Quản trị viên), `sitter.lan@pawmew.vn` (Bảo mẫu đã xác minh), `customer.huy@pawmew.vn` (Khách hàng).

---

## Hỗ trợ & Khắc phục lỗi thường gặp

* **Lỗi trùng cổng `5432` (hay gặp trên máy Windows):** Nếu máy đã từng cài PostgreSQL trực tiếp trước đó, hãy tắt dịch vụ Postgres cục bộ rồi bật lại Docker:
  ```powershell
  Stop-Service postgresql*
  ```
* **Lỗi PowerShell chặn chạy file `.\mvnw.cmd` trên Windows:** Mở PowerShell và chạy lệnh cấp quyền 1 lần:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
  ```
* **Làm mới sạch dữ liệu Database để chạy lại Flyway và Seeder từ đầu:**
  ```bash
  docker compose -f docker-compose.infra.yml down -v
  docker compose -f docker-compose.infra.yml up -d
  ```
* **Kiểm tra trạng thái hoạt động (Health Check) của dịch vụ:**
  ```bash
  curl http://localhost:8081/actuator/health
  ```

---

## Tác giả

* **Phạm Hồng Gia Huy** — [@phghuyit](https://github.com/phghuyit)
* **Hồng Tuyết** — Thành viên phát triển chính

---

## Lịch sử phiên bản

* **0.2** *(Hiện tại)*
  * Hoàn thiện các thực thể (Entities), Repository, DTO, Mapper, dịch vụ CRUD và kịch bản khởi tạo bảng Flyway (`V1__init.sql`) cho `identity-pet-service` và `booking-service`.
  * Bổ sung trình nạp dữ liệu mẫu tự động (`IdentityDataSeeder`), khung gọi liên dịch vụ OpenFeign, chức năng Đánh giá (Review) và xử lý ngoại lệ tập trung.
  * Chuẩn hóa toàn bộ các module Backend về Java 21 LTS.
* **0.1**
  * Thiết lập khung kiến trúc ban đầu: 6 microservices Spring Cloud, khung giao diện Next.js 16 và hạ tầng Docker Compose (PostgreSQL, Redis, RabbitMQ).

---

## Giấy phép

Dự án được phát triển phục vụ mục đích học tập và hồ sơ năng lực cá nhân (Portfolio). Vui lòng liên hệ nhóm tác giả nếu có nhu cầu sử dụng lại mã nguồn.

---

## Lời cảm ơn

* [DomPizzie README Template](https://gist.github.com/DomPizzie/7a5ff55ffa9081f2de27c315f5018afc)
* [Tài liệu chính thức Spring Boot & Spring Cloud](https://spring.io/projects/spring-cloud)
* [Tài liệu chính thức Next.js](https://nextjs.org/docs)
* [Vietnam Provinces Open API](https://provinces.open-api.vn/)
