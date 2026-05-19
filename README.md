# Inventory-Management

A modern full-stack Garment ERP & Inventory Management System built for textile and apparel manufacturing workflows.
Designed for managing raw materials, production flow, inventory tracking, dispatch operations, and garment design lifecycle in a clean industrial-style dashboard UI.

Because apparently spreadsheets alone were not enough suffering for manufacturing businesses.

---

## 🚀 Features

### 📊 Dashboard

* Production overview
* Inventory statistics
* Dispatch tracking
* Order summaries
* Low-stock monitoring

### 🎨 Design Management

* Create garment designs
* Track design numbers
* Category management
* Supplier association
* HSN code support

### 🧵 Raw Material Management

* Fabric & accessory inventory
* Supplier tracking
* Stock quantity monitoring
* Unit-based inventory system
* Low stock alerts

### ⚙️ Process & Production

* Production workflow handling
* Batch management
* Process tracking
* Material consumption logging

### 📦 Inventory Operations

* Material issue & receive system
* Transaction logs
* Order-linked inventory movement
* Process-linked inventory operations

### 🚚 Dispatch Management

* Dispatch order tracking
* Quantity management
* Shipment logging

### 🔐 Authentication

* Secure login system
* Session management
* Role-ready architecture

---

# 🖼️ Screenshots

## Designs Module

![Designs Module](https://raw.githubusercontent.com/abhisheksharma3569/Inventory-Management/main/screenshots/designs.png)

---

## Raw Materials Module

![Raw Materials](https://raw.githubusercontent.com/abhisheksharma3569/Inventory-Management/main/screenshots/raw-materials.png)

---

## Inventory Module

![Inventory](https://raw.githubusercontent.com/abhisheksharma3569/Inventory-Management/main/screenshots/inventory.png)

---

# 🛠️ Tech Stack

## Frontend

* React.js
* Tailwind CSS
* ShadCN UI
* Axios

## Backend

* Python
* FastAPI
* MongoDB
* Uvicorn

## Testing

* Pytest
* Requests

---

# 📁 Project Structure

```bash
Inventory-Management/
│
├── backend/
│   ├── routes/
│   ├── server.py
│   ├── database.py
│   ├── auth_utils.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
│
├── test_reports/
├── memory/
├── README.md
└── .gitignore
```

---

# ⚡ Installation

## 1. Clone Repository

```bash
git clone https://github.com/abhisheksharma3569/Inventory-Management.git
cd Inventory-Management
```

---

# 🔧 Backend Setup

## Create Virtual Environment

### Windows

```bash
python -m venv .venv
```

### Linux/macOS

```bash
python3 -m venv .venv
```

---

## Activate Environment

### Windows

```bash
.venv\Scripts\activate
```

### Linux/macOS

```bash
source .venv/bin/activate
```

---

## Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

---

## Run Backend Server

```bash
python server.py
```

OR

```bash
uvicorn server:app --reload
```

Backend runs on:

```txt
http://localhost:8000
```

Swagger API Docs:

```txt
http://localhost:8000/docs
```

---

# 🎨 Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Run frontend:

```bash
npm start
```

OR

```bash
npm run dev
```

Frontend usually runs on:

```txt
http://localhost:3000
```

---

# 🧪 Backend Testing

Run automated backend tests:

```bash
python backend_test.py
```

Current test status:

* ✅ 25/25 tests passed

The backend test suite validates:

* Authentication
* Orders
* Inventory
* Dispatch
* Production
* Dashboard APIs
* CRUD operations

Humanity invented microservices just to create more things needing tests. Admirable commitment to complexity.

---

# 🔐 Environment Variables

Create `.env` files inside:

```txt
backend/.env
frontend/.env
```

Example backend `.env`:

```env
MONGO_URL=your_mongodb_url
SECRET_KEY=your_secret_key
```

---

# 📌 Future Improvements

* Role-based access control
* PDF invoice generation
* Analytics dashboard
* Barcode integration
* Multi-warehouse support
* Purchase order automation
* Email notifications
* Deployment pipeline
* Docker support

---

# 🤝 Contributing

1. Fork repository
2. Create feature branch

```bash
git checkout -b feature-name
```

3. Commit changes

```bash
git commit -m "Added new feature"
```

4. Push branch

```bash
git push origin feature-name
```

5. Open Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Abhishek Sharma**

GitHub:
[abhisheksharma3569 GitHub Profile](https://github.com/abhisheksharma3569?utm_source=chatgpt.com)

---

# ⭐ Support

If you found this project useful:

* Star the repository
* Fork it
* Contribute improvements

Tiny orange buttons on GitHub. Modern equivalent of medieval peasants leaving offerings at temples.
