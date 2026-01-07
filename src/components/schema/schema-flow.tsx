"use client"

import { useMemo, useCallback } from "react"
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    Node,
    Edge,
    ConnectionMode,
    Panel,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useDatabaseContext } from "@/components/database-provider"
import { EmptyState } from "@/components/empty-state"
import { GitGraph, ZoomIn, ZoomOut } from "lucide-react"
import TableNode from "./table-node"
import { Button } from "@/components/ui/button"

const nodeTypes = {
    tableNode: TableNode,
}

interface SchemaFlowProps {
    onNodeClick?: (tableName: string) => void
}

export function SchemaFlow({ onNodeClick }: SchemaFlowProps) {
    const { dbName, tables } = useDatabaseContext()

    const initialNodes: Node[] = useMemo(() => {
        if (!tables.length) return []

        const cols = Math.ceil(Math.sqrt(tables.length))

        return tables.map((table, idx) => ({
            id: table.name,
            type: "tableNode",
            position: {
                x: (idx % cols) * 280 + 50,
                y: Math.floor(idx / cols) * 300 + 50,
            },
            data: {
                label: table.name,
                columns: table.columns,
                rowCount: table.rowCount,
            },
        }))
    }, [tables])

    // Detect foreign key relationships from column names
    const initialEdges: Edge[] = useMemo(() => {
        if (!tables.length) return []

        const edges: Edge[] = []
        const tableNames = new Set(tables.map((t) => t.name.toLowerCase()))

        tables.forEach((table) => {
            table.columns.forEach((col) => {
                // Check for common FK patterns: table_id, tableId, FK_table
                const colLower = col.name.toLowerCase()

                if (colLower.endsWith("_id") && !col.pk) {
                    const refTableName = colLower.replace(/_id$/, "")
                    const refTable = tables.find(
                        (t) => t.name.toLowerCase() === refTableName ||
                            t.name.toLowerCase() === refTableName + "s"
                    )

                    if (refTable) {
                        const pkCol = refTable.columns.find((c) => c.pk)
                        if (pkCol) {
                            edges.push({
                                id: `${table.name}-${col.name}-${refTable.name}`,
                                source: refTable.name,
                                sourceHandle: `${pkCol.name}-source`,
                                target: table.name,
                                targetHandle: `${col.name}-target`,
                                type: "smoothstep",
                                animated: true,
                                style: { stroke: "hsl(var(--primary))", strokeWidth: 2 },
                            })
                        }
                    }
                }
            })
        })

        return edges
    }, [tables])

    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

    const handleNodeClick = useCallback(
        (_: React.MouseEvent, node: Node) => {
            onNodeClick?.(node.id)
        },
        [onNodeClick]
    )

    if (!dbName || tables.length === 0) {
        return (
            <EmptyState
                icon={GitGraph}
                title="Schema Visualizer"
                description="Vue interactive de votre schéma de base de données. Chargez d'abord une base de données depuis le Dashboard."
            />
        )
    }

    return (
        <div className="flex-1 h-full">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={handleNodeClick}
                nodeTypes={nodeTypes}
                connectionMode={ConnectionMode.Loose}
                fitView
                fitViewOptions={{ padding: 0.2 }}
                className="bg-background"
            >
                <Background gap={16} size={1} className="!bg-muted/30" />
                <Controls className="!bg-card !border !shadow-lg" />
                <MiniMap
                    className="!bg-card !border !shadow-lg"
                    nodeColor="hsl(var(--primary))"
                    maskColor="hsl(var(--background) / 0.8)"
                />
                <Panel position="top-left" className="!m-4">
                    <div className="bg-card border rounded-lg px-3 py-2 shadow-sm">
                        <span className="text-sm font-medium">{dbName}</span>
                        <span className="text-xs text-muted-foreground ml-2">
                            {tables.length} tables
                        </span>
                    </div>
                </Panel>
            </ReactFlow>
        </div>
    )
}
