ROZMATE — TESTER BUILD (clean data) — GO-LIVE (Free Hosting + APK)
=======================================
Ha zip = RozMate Final Demo (Client App + Super Admin) + GitHub auto-hosting + 2 APK (User ani Admin).
Server / PythonAnywhere / database lagat nahi. Sagla GitHub var free.

ZIP MADHE KAY AAHE
  web/                    Website (landing + app/ + admin/)
  .github/workflows/      pages.yml (site live karto), build-apk.yml (2 APK banvto)
  scripts/make_icons.py   APK cha icon (RozMate logo) set karto

STEP 1 — GitHub repo
  1. github.com var login kara -> New repository -> Name: rozmate -> Public -> Create.
  2. Zip PC var unzip kara (.github folder hidden asu shakto, to rahu dya).
  3. Folder madhe terminal ughada:
       git init
       git add .
       git commit -m "RozMate"
       git branch -M main
       git remote add origin https://github.com/GITHUBUSER/rozmate.git
       git push -u origin main
     (Git nasel tar: Add file -> Upload files ni sarva files/folders drag kara.
      Mag Add file -> Create new file: .github/workflows/pages.yml ani
      .github/workflows/build-apk.yml — donhi chi text paste kara -> Commit.)

STEP 2 — Website live (Pages)
  1. Repo -> Settings -> Pages -> Source = "GitHub Actions" nivda.
  2. Actions tab -> "Deploy website" green ✔ hoyi paryant thamba (1-2 min). Nahi chalala tar Run workflow daba.
  3. Tuzi site:  https://GITHUBUSER.github.io/rozmate/
       Client :  .../rozmate/app/
       Admin  :  .../rozmate/admin/

STEP 3 — APK banva
  1. Repo -> Settings -> Secrets and variables -> Actions -> Variables -> New repository variable
       Name : APP_URL
       Value: https://GITHUBUSER.github.io/rozmate      (shevti / nako)
  2. Actions -> "Build APKs" -> Run workflow -> Run. 8-12 minute.
  3. Repo mukhya page -> Releases -> "RozMate test build 1" -> Assets:
       RozMate-user.apk   -> testers sathi
       RozMate-admin.apk  -> fakt tuzya sathi
  4. Phone var install: Install unknown apps allow -> Play Protect "Install anyway" (debug APK aahe, normal).

CLEAN DATA (ya build madhe)
  - Sample users/payments, demo account ani fake OTP login (phone/Gmail) kadhun takle aahet. Sagla rikama.
  - Default vendors (Milk/Newspaper/Water) pn nahit. Tester swatah vendor add karto.
  - Trial 365 divas: testers la sarva Premium features khule (vendor/family limit nahi).
  - Storage navin aahe, mhanun tuzya phone var jhunya demo cha data disnar nahi.

LOGIN
  Client : tester "Sign up" karto (Name, Email, Phone, Password). Parat login: Email + Password.
           Password visarla tar "Forgot password?" madhe navin set karta yeto (is demo madhe email jat nahi).
  Admin  : kontahi email + kontahi password + PIN 1234.  PIN lagech badla: Admin -> App control -> Change PIN.

TESTERS LA SANGA (4-5 lok, roj vaprayla)
  - Data tyanchya swatachya phone madhe save hoto. App uninstall kela kinva "Clear data/storage" kela tar data jato.
  - Dar athvdyala Export CSV (Client madhe) karun Theva — backup hach.
  - Ekach vyakti ek phone/browser var vapra. Dusrya phone var login kela tar tithe data disnar nahi.
  - Navin APK build zalyavar jun APK uninstall karu naka tar data jato; adhi CSV export kara.
    (Site update (git push) kelyavar APK parat banvaychi garaj nahi, data pn tikto.)

MAHATVACHE LIMITS (vachun theva)
  - Data phone/browser madhe (localStorage) save hoto. Server nahi. Mhanun:
      * Admin APK ani User APK che data ekmekanna dista nahi. Admin ne block/price badalle tar
        te fakt tya-chya device var. Admin -> Client link fakt browser madhe, same site + same device var chalto.
      * Testers che data tyanchya phone var, tuzya kade nahi.
  - Voice entry APK madhe nahi chalnar shakto (Android WebView la speech support nahi). Chrome madhe site vapra.
  - Payments simulated, passwords halka hash, admin PIN page code madhe. Sensitive data (bank/Aadhaar) takayla sangu naka.
  - Navin APK build zalyavar jun APK uninstall kara, mag navin install kara (debug key badalte).
  - Debug APK Play Store var takta yet nahi.
  - Site cha URL badalla tar APP_URL badla ani Build APKs parat chalva.
  - Site update karaychi tar web/ madhe files badla -> git push. Site apoaap update hote; APK parat banvaychi garaj nahi.

REAL PRODUCT SATHI PUDHE
  Backend (Firebase / Supabase) login + shared data sathi, Razorpay payments, FCM push, proper signing key + privacy policy.
