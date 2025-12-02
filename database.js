/**
 * Gerenciamento de IndexedDB (sem módulos ES6)
 * Armazena orçamentos localmente no navegador
 */

const DB_NAME = "OrcamentosDB"
const DB_VERSION = 1
const STORE_NAME = "orcamentos"

class DatabaseManager {
  constructor() {
    this.db = null
    this.initPromise = this.init()
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => {
        console.error("[v0] Erro ao abrir IndexedDB:", request.error)
        reject(request.error)
      }

      request.onsuccess = () => {
        this.db = request.result
        console.log("[v0] IndexedDB inicializado com sucesso")
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        const db = event.target.result

        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, {
            keyPath: "id",
            autoIncrement: true,
          })

          objectStore.createIndex("email", "email", { unique: false })
          objectStore.createIndex("respondido", "respondido", { unique: false })
          objectStore.createIndex("data", "data", { unique: false })

          console.log("[v0] Object store criado")
        }
      }
    })
  }

  async ensureInit() {
    if (!this.db) {
      await this.initPromise
    }
  }

  async adicionar(orcamento) {
    await this.ensureInit()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.add({
        ...orcamento,
        data: new Date(orcamento.data || Date.now()).toISOString(),
      })

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        console.log("[v0] Orçamento adicionado com ID:", request.result)
        resolve(request.result)
      }
    })
  }

  async listarTodos() {
    await this.ensureInit()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readonly")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.getAll()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const dados = request.result.sort((a, b) => new Date(b.data) - new Date(a.data))
        console.log("[v0] Orçamentos listados:", dados.length)
        resolve(dados)
      }
    })
  }

  async obterPorId(id) {
    await this.ensureInit()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readonly")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.get(id)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  async atualizar(id, dados) {
    await this.ensureInit()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)

      const request = objectStore.get(id)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const orcamento = request.result
        const updateRequest = objectStore.put({
          ...orcamento,
          ...dados,
        })

        updateRequest.onerror = () => reject(updateRequest.error)
        updateRequest.onsuccess = () => {
          console.log("[v0] Orçamento atualizado:", id)
          resolve(updateRequest.result)
        }
      }
    })
  }

  async deletar(id) {
    await this.ensureInit()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.delete(id)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        console.log("[v0] Orçamento deletado:", id)
        resolve()
      }
    })
  }

  async limparTudo() {
    await this.ensureInit()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.clear()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        console.log("[v0] Banco de dados limpo")
        resolve()
      }
    })
  }
}

const dbManager = new DatabaseManager()
window.dbManager = dbManager
console.log("[v0] DatabaseManager inicializado")
