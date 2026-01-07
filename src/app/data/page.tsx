"use client"

import { useState, useMemo } from "react"
import { Table as TableIcon, Search } from "lucide-react"
import { useDatabaseContext } from "@/components/database-provider"
import { EmptyState } from "@/components/empty-state"
import { Input } from "@/components/ui/input"
import { DataTable } from "@/components/data-table/data-table"
import { generateColumns } from "@/components/data-table/columns"

export default function DataPage() {
    const { dbName, tables, executeQuery } = useDatabaseContext()
    const [selectedTable, setSelectedTable] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState("")

    // Fetch all data for the selected table (client-side processing for shadcn table features)
    // In a real large-scale app, we would implement server-side pagination efficiently
    // sql.js is in-memory so fetching 1000 rows is fine
    const tableData = useMemo(() => {
        if (!selectedTable || !executeQuery) return { columns: [], data: [] }

        // Limit to 2000 rows for performance
        const result = executeQuery(`SELECT * FROM "${selectedTable}" LIMIT 2000`)

        if (!result) return { columns: [], data: [] }

        const columns = generateColumns(result.columns)

        // Transform arrays to objects
        const data = result.values.map((row) => {
            const rowObj: Record<string, any> = {}
            result.columns.forEach((col, idx) => {
                rowObj[col] = row[idx]
            })
            return rowObj
        })

        return { columns, data }
    }, [selectedTable, executeQuery])

    // Filter tables by search term
    const filteredTables = useMemo(() => {
        if (!searchTerm) return tables
        return tables.filter((t) =>
            t.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [tables, searchTerm])

    if (!dbName || tables.length === 0) {
        return (
            <EmptyState
                icon={TableIcon}
                title="Data Explorer"
                description="Explorez et modifiez les données de vos tables. Chargez d'abord une base de données depuis le Dashboard."
            />
        )
    }

    return (
        <div className="flex flex-1 h-[calc(100vh-48px)]">
            {/* Table list sidebar */}
            <div className="w-64 border-r bg-muted/30 flex flex-col">
                <div className="p-3 border-b">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8 h-9"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-auto p-2">
                    {filteredTables.map((table) => (
                        <button
                            key={table.name}
                            onClick={() => setSelectedTable(table.name)}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2 transition-colors ${selectedTable === table.name
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                        >
                            <TableIcon className="h-4 w-4 shrink-0" />
                            <span className="truncate flex-1">{table.name}</span>
                            <span className="text-xs opacity-70">{table.rowCount}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Data table area */}
            <div className="flex-1 flex flex-col overflow-hidden p-8">
                {selectedTable ? (
                    <div className="flex flex-col h-full space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">{selectedTable}</h2>
                            <p className="text-muted-foreground">
                                Gérez les données de la table {selectedTable}.
                            </p>
                        </div>

                        <div className="flex-1 overflow-hidden">
                            <DataTable
                                columns={tableData.columns}
                                data={tableData.data}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                            <TableIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>Sélectionnez une table dans la liste</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
