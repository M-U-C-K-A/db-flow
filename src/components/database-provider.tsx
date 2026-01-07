"use client"

import { createContext, useContext, useState, ReactNode, useCallback } from "react"
import initSqlJs, { Database as SqlJsDatabase } from "sql.js"

interface TableInfo {
    name: string
    columns: {
        name: string
        type: string
        notnull: boolean
        pk: boolean
    }[]
    foreignKeys: {
        table: string
        from: string
        to: string
    }[]
    rowCount: number
}

interface DatabaseContextType {
    db: SqlJsDatabase | null
    dbName: string | null
    tables: TableInfo[]
    isLoading: boolean
    error: string | null
    loadDatabase: (file: File) => Promise<void>
    closeDatabase: () => void
    refreshTables: () => void
    executeQuery: (sql: string) => { columns: string[]; values: unknown[][] } | null
}

const DatabaseContext = createContext<DatabaseContextType | null>(null)

export function useDatabaseContext() {
    const context = useContext(DatabaseContext)
    if (!context) {
        throw new Error("useDatabaseContext must be used within a DatabaseProvider")
    }
    return context
}

interface DatabaseProviderProps {
    children: ReactNode
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
    const [db, setDb] = useState<SqlJsDatabase | null>(null)
    const [dbName, setDbName] = useState<string | null>(null)
    const [tables, setTables] = useState<TableInfo[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const loadDatabase = useCallback(async (file: File) => {
        setIsLoading(true)
        setError(null)

        try {
            // Initialize SQL.js with WASM
            const SQL = await initSqlJs({
                locateFile: (filename: string) => `https://sql.js.org/dist/${filename}`
            })

            // Read file as ArrayBuffer
            const arrayBuffer = await file.arrayBuffer()
            const uint8Array = new Uint8Array(arrayBuffer)

            // Open database
            const database = new SQL.Database(uint8Array)

            // Get tables info
            const tablesQuery = database.exec(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            )

            const tableInfos: TableInfo[] = []

            if (tablesQuery.length > 0) {
                for (const row of tablesQuery[0].values) {
                    const tableName = row[0] as string

                    // Get columns info
                    const columnsQuery = database.exec(`PRAGMA table_info("${tableName}")`)
                    const columns = columnsQuery[0]?.values.map((col) => ({
                        name: col[1] as string,
                        type: col[2] as string,
                        notnull: col[3] === 1,
                        pk: col[5] === 1
                    })) || []

                    // Get foreign keys
                    const fksQuery = database.exec(`PRAGMA foreign_key_list("${tableName}")`)
                    const foreignKeys = fksQuery[0]?.values.map((fk) => ({
                        table: fk[2] as string, // target table
                        from: fk[3] as string,  // source column
                        to: fk[4] as string     // target column
                    })) || []

                    // Get row count
                    const countQuery = database.exec(`SELECT COUNT(*) FROM "${tableName}"`)
                    const rowCount = countQuery[0]?.values[0]?.[0] as number || 0

                    tableInfos.push({
                        name: tableName,
                        columns,
                        foreignKeys,
                        rowCount
                    })
                }
            }

            // Close previous db if exists
            if (db) {
                db.close()
            }

            setDb(database)
            setDbName(file.name)
            setTables(tableInfos)
            setIsLoading(false)

            console.log(`Database loaded: ${file.name}`, tableInfos)
        } catch (err) {
            console.error("Error loading database:", err)
            setError(err instanceof Error ? err.message : "Erreur lors du chargement de la base de données")
            setIsLoading(false)
        }
    }, [db])

    const closeDatabase = useCallback(() => {
        if (db) {
            db.close()
        }
        setDb(null)
        setDbName(null)
        setTables([])
        setError(null)
    }, [db])

    const executeQuery = useCallback((sql: string) => {
        if (!db) return null
        try {
            const result = db.exec(sql)
            if (result.length === 0) return { columns: [], values: [] }
            return {
                columns: result[0].columns,
                values: result[0].values
            }
        } catch (err) {
            console.error("Query error:", err)
            return null
        }
    }, [db])

    const refreshTables = useCallback(() => {
        if (!db) return

        try {
            const tablesQuery = db.exec(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            )

            const tableInfos: TableInfo[] = []

            if (tablesQuery.length > 0) {
                for (const row of tablesQuery[0].values) {
                    const tableName = row[0] as string

                    // Get columns info
                    const columnsQuery = db.exec(`PRAGMA table_info("${tableName}")`)
                    const columns = columnsQuery[0]?.values.map((col) => ({
                        name: col[1] as string,
                        type: col[2] as string,
                        notnull: col[3] === 1,
                        pk: col[5] === 1
                    })) || []

                    // Get foreign keys
                    const fksQuery = db.exec(`PRAGMA foreign_key_list("${tableName}")`)
                    const foreignKeys = fksQuery[0]?.values.map((fk) => ({
                        table: fk[2] as string, // target table
                        from: fk[3] as string,  // source column
                        to: fk[4] as string     // target column
                    })) || []

                    // Get row count
                    const countQuery = db.exec(`SELECT COUNT(*) FROM "${tableName}"`)
                    const rowCount = countQuery[0]?.values[0]?.[0] as number || 0

                    tableInfos.push({
                        name: tableName,
                        columns,
                        foreignKeys,
                        rowCount
                    })
                }
            }

            setTables(tableInfos)
        } catch (err) {
            console.error("Error refreshing tables:", err)
        }
    }, [db])

    return (
        <DatabaseContext.Provider
            value={{
                db,
                dbName,
                tables,
                isLoading,
                error,
                loadDatabase,
                closeDatabase,
                refreshTables,
                executeQuery
            }}
        >
            {children}
        </DatabaseContext.Provider>
    )
}
