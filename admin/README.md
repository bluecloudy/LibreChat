# LibreChat Admin Panel

## Components
- **Client**: Next.js + shadcn/ui (Port 3002)
- **API**: Next.js API Routes + Mongoose (Port 3001)

## Setup

## Docker Setup

1.  **Start Main App**
    Ensure the main LibreChat app is running (it creates the network).

2.  **Start Admin Panel**
    ```bash
    cd admin
    docker-compose up -d --build
    ```

3.  **Access**
    -   Client: [http://localhost:3002](http://localhost:3002)
    -   API: [http://localhost:3001](http://localhost:3001)

## Manual Setup

1.  **Configure Environment**
    -   Ensure `admin/api/.env` contains `MONGO_URI`.
    -   Default: `mongodb://127.0.0.1:27017/LibreChat`

2.  **Install Dependencies**
    ```bash
    cd admin/client && npm install
    cd admin/api && npm install
    ```

3.  **Run Development Servers**
    
    Open two terminals:

    Terminal 1 (API):
    ```bash
    cd admin/api
    npm run dev -- -p 3001
    ```

    Terminal 2 (Client):
    ```bash
    cd admin/client
    npm run dev -- -p 3002
    ```

4.  **Access**
    Open [http://localhost:3002](http://localhost:3002)

## Features
-   **Users**: View list of users.
-   **Payments**: View transaction history.
