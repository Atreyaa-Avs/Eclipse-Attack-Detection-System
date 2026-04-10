import { useCallback, useMemo, useState, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  MarkerType,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  Panel,
  NodeToolbar,
  Position,
  BackgroundVariant,
  Handle,
} from "reactflow";
import "reactflow/dist/style.css";
import type { GraphData, DetectionResult } from "@/types";
import {
  IconServer,
  IconRouter,
  IconDeviceDesktop,
  IconShieldCheck,
  IconAlertTriangle,
  IconPlus,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface NetworkGraphProps {
  graph: GraphData;
  detection: DetectionResult;
}

// Custom Node Component
function CustomNode({ data, selected }: any) {
  const isAttack = data.isAttack;
  const nodeType = data.nodeType || "peer";

  const getIcon = () => {
    switch (nodeType) {
      case "server":
        return <IconServer size={16} />;
      case "router":
        return <IconRouter size={16} />;
      case "client":
        return <IconDeviceDesktop size={16} />;
      default:
        return <IconServer size={16} />;
    }
  };

  return (
    <div
      className="group custom-node"
      style={{
        background: isAttack
          ? "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)"
          : "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
        border: `2px solid ${
          selected
            ? isAttack
              ? "#dc2626"
              : "#16a34a"
            : isAttack
              ? "#ef4444"
              : "#22c55e"
        }`,
        borderRadius: "12px",
        padding: "12px 16px",
        minWidth: "160px",
        boxShadow: selected
          ? `0 0 0 3px ${
              isAttack ? "rgba(239, 68, 68, 0.2)" : "rgba(34, 197, 94, 0.2)"
            }, 0 8px 24px rgba(0, 0, 0, 0.12)`
          : isAttack
            ? "0 0 20px rgba(239, 68, 68, 0.25), 0 4px 12px rgba(239, 68, 68, 0.15)"
            : "0 0 20px rgba(34, 197, 94, 0.25), 0 4px 12px rgba(34, 197, 94, 0.15)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        cursor: "grab",
        position: "relative",
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: isAttack ? "#dc2626" : "#16a34a",
          border: "2px solid white",
          width: "12px",
          height: "12px",
        }}
      />

      <NodeToolbar
        isVisible={selected}
        position={Position.Top}
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "8px",
          padding: "4px 8px",
          fontSize: "11px",
          fontWeight: 600,
          color: "var(--color-text)",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        {data.ip || "Node"}
      </NodeToolbar>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "8px",
            background: isAttack ? "#fee2e2" : "#dcfce7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: isAttack ? "#991b1b" : "#166534",
          }}
        >
          {getIcon()}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: "13px",
              color: isAttack ? "#991b1b" : "#166534",
              fontFamily: "'Outfit', ui-sans-serif, system-ui",
              marginBottom: "2px",
            }}
          >
            {data.label}
          </div>
          {data.packets && (
            <div
              style={{
                fontSize: "10px",
                color: isAttack ? "#dc2626" : "#16a34a",
                fontWeight: 600,
              }}
            >
              {data.packets} packets
            </div>
          )}
        </div>
        {data.status && (
          <div style={{ marginLeft: "4px" }}>
            {data.status === "secure" ? (
              <IconShieldCheck size={14} color="#16a34a" />
            ) : (
              <IconAlertTriangle size={14} color="#dc2626" />
            )}
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: isAttack ? "#dc2626" : "#16a34a",
          border: "2px solid white",
          width: "12px",
          height: "12px",
        }}
      />
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

// Generate default network topology WITH PROPER ARROWS
const generateDefaultNetwork = (
  isAttack: boolean,
): { nodes: Node[]; edges: Edge[] } => {
  const edgeColor = isAttack ? "#ef4444" : "#22c55e";

  const defaultNodes: Node[] = [
    {
      id: "gateway",
      type: "custom",
      position: { x: 400, y: 50 },
      data: {
        label: "Gateway",
        nodeType: "router",
        ip: "192.168.1.1",
        packets: 1250,
        status: "secure",
        isAttack,
      },
    },
    {
      id: "peer-1",
      type: "custom",
      position: { x: 150, y: 200 },
      data: {
        label: "Peer Node 1",
        nodeType: "server",
        ip: "192.168.1.10",
        packets: 842,
        status: isAttack ? "compromised" : "secure",
        isAttack,
      },
    },
    {
      id: "peer-2",
      type: "custom",
      position: { x: 400, y: 200 },
      data: {
        label: "Peer Node 2",
        nodeType: "server",
        ip: "192.168.1.11",
        packets: 756,
        status: "secure",
        isAttack,
      },
    },
    {
      id: "peer-3",
      type: "custom",
      position: { x: 650, y: 200 },
      data: {
        label: "Peer Node 3",
        nodeType: "server",
        ip: "192.168.1.12",
        packets: 923,
        status: "secure",
        isAttack,
      },
    },
    {
      id: "client-1",
      type: "custom",
      position: { x: 100, y: 380 },
      data: {
        label: "Client A",
        nodeType: "client",
        ip: "192.168.1.100",
        packets: 234,
        status: "secure",
        isAttack,
      },
    },
    {
      id: "client-2",
      type: "custom",
      position: { x: 300, y: 380 },
      data: {
        label: "Client B",
        nodeType: "client",
        ip: "192.168.1.101",
        packets: 189,
        status: "secure",
        isAttack,
      },
    },
    {
      id: "client-3",
      type: "custom",
      position: { x: 500, y: 380 },
      data: {
        label: "Client C",
        nodeType: "client",
        ip: "192.168.1.102",
        packets: 312,
        status: "secure",
        isAttack,
      },
    },
    {
      id: "client-4",
      type: "custom",
      position: { x: 700, y: 380 },
      data: {
        label: "Client D",
        nodeType: "client",
        ip: "192.168.1.103",
        packets: 267,
        status: "secure",
        isAttack,
      },
    },
  ];

  // Define edges with proper arrow styling
  const defaultEdges: Edge[] = [
    {
      id: "e-gateway-peer1",
      source: "gateway",
      target: "peer-1",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 3,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-gateway-peer2",
      source: "gateway",
      target: "peer-2",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 3,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-gateway-peer3",
      source: "gateway",
      target: "peer-3",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 3,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer1-peer2",
      source: "peer-1",
      target: "peer-2",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer2-peer3",
      source: "peer-2",
      target: "peer-3",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer1-client1",
      source: "peer-1",
      target: "client-1",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer1-client2",
      source: "peer-1",
      target: "client-2",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer2-client2",
      source: "peer-2",
      target: "client-2",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer2-client3",
      source: "peer-2",
      target: "client-3",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer3-client3",
      source: "peer-3",
      target: "client-3",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
    {
      id: "e-peer3-client4",
      source: "peer-3",
      target: "client-4",
      type: "smoothstep",
      animated: true,
      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 20,
        height: 20,
      },
    },
  ];

  return { nodes: defaultNodes, edges: defaultEdges };
};

function NetworkGraph({ graph, detection }: NetworkGraphProps) {
  const isAttack = detection.status === "ATTACK";
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Use provided graph data or fall back to default network
  const hasGraphData = graph.nodes && graph.nodes.length > 0;

  const initialData = useMemo(() => {
    if (hasGraphData) {
      const edgeColor = isAttack ? "#ef4444" : "#22c55e";
      const nodes: Node[] = graph.nodes.map((node, i) => {
        const total = Math.max(graph.nodes.length, 1);
        const angle = (2 * Math.PI * i) / total;
        const radius = 220;
        const cx = 400;
        const cy = 280;

        return {
          id: node.id,
          type: "custom",
          data: {
            label: node.label,
            nodeType: "server",
            ip: `192.168.1.${10 + i}`,
            packets: Math.floor(Math.random() * 1000) + 200,
            status: isAttack && i === 0 ? "compromised" : "secure",
            isAttack,
          },
          position: {
            x: cx + radius * Math.cos(angle) - 70,
            y: cy + radius * Math.sin(angle) - 30,
          },
        };
      });

      const edges: Edge[] = (graph.edges ?? []).map((edge, i) => ({
        id: `e-${i}`,
        source: edge.source,
        target: edge.target,
        type: "smoothstep",
        animated: true,
        style: {
          stroke: edgeColor,
          strokeWidth: 3,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeColor,
          width: 20,
          height: 20,
        },
      }));

      return { nodes, edges };
    } else {
      return generateDefaultNetwork(isAttack);
    }
  }, [graph, isAttack, hasGraphData]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialData.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialData.edges);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Sync state when initialData changes (e.g., from WebSocket updates)
  useEffect(() => {
    setNodes(initialData.nodes);
    setEdges(initialData.edges);
  }, [initialData, setNodes, setEdges]);

  // Update nodes when detection status changes
  useMemo(() => {
    const edgeColor = isAttack ? "#ef4444" : "#22c55e";
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        type: "default",
        animated: true,
        style: {
          stroke: edgeColor,
          strokeWidth: 3,
          zIndex: 10,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeColor,
          width: 20,
          height: 20,
        },
      })),
    );
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isAttack,
        },
      })),
    );
  }, [isAttack, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const edgeColor = isAttack ? "#ef4444" : "#22c55e";
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: "smoothstep",
            animated: true,
            style: {
              stroke: edgeColor,
              strokeWidth: 2,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: edgeColor,
              width: 20,
              height: 20,
            },
          },
          eds,
        ),
      );
    },
    [setEdges, isAttack],
  );

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node.id);
  }, []);

  // Add new node
  const handleAddNode = () => {
    const newNodeId = `node-${Date.now()}`;
    const totalNodes = nodes.length + 1;
    const angle = (2 * Math.PI * (totalNodes - 1)) / Math.max(totalNodes, 1);
    const radius = 250;
    const cx = 400;
    const cy = 280;

    const newNode: Node = {
      id: newNodeId,
      type: "custom",
      data: {
        label: `Node ${totalNodes}`,
        nodeType: totalNodes <= 4 ? "server" : "client",
        ip: `192.168.1.${100 + totalNodes}`,
        packets: Math.floor(Math.random() * 1000) + 100,
        status: "secure",
        isAttack,
      },
      position: {
        x: cx + radius * Math.cos(angle) - 70,
        y: cy + radius * Math.sin(angle) - 30,
      },
    };

    setNodes((nds) => [...nds, newNode]);
  };

  // Delete selected nodes - shows confirmation dialog
  const handleDeleteSelected = () => {
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length > 0) {
      setShowDeleteDialog(true);
    }
  };

  // Listen for Delete key press
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete") {
        handleDeleteSelected();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nodes]);

  // Confirm deletion
  const confirmDelete = () => {
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length > 0) {
      const selectedIds = selectedNodes.map((n) => n.id);
      setNodes((nds) => nds.filter((node) => !selectedIds.includes(node.id)));
      setEdges((eds) =>
        eds.filter(
          (edge) =>
            !selectedIds.includes(edge.source) &&
            !selectedIds.includes(edge.target),
        ),
      );
    }
    setShowDeleteDialog(false);
  };

  // Cancel deletion
  const cancelDelete = () => {
    setShowDeleteDialog(false);
  };

  // Clear all nodes
  const handleClearAll = () => {
    setNodes([]);
    setEdges([]);
  };

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{
          padding: 0.3,
          minZoom: 0.5,
          maxZoom: 1.5,
        }}
        minZoom={0.3}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.85 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        style={{
          backgroundImage: `radial-gradient(circle, var(--color-graph-line) 1.5px, transparent 1.5px)`,
          backgroundSize: "24px 24px",
        }}
      >
        <Background
          color="var(--color-graph-line)"
          gap={24}
          size={1.5}
          variant={BackgroundVariant.Dots}
        />
        <MiniMap
          nodeColor={(node) => {
            const data = node.data as any;
            return data.isAttack ? "#fef2f2" : "#f0fdf4";
          }}
          nodeStrokeColor={(node) => {
            const data = node.data as any;
            return data.isAttack ? "#ef4444" : "#22c55e";
          }}
          nodeBorderRadius={12}
          maskColor="var(--color-minimap-mask)"
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "8px",
          }}
        />
        <Controls
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          }}
        />

        {/* Top-left panel: Add node and view controls */}
        <Panel position="top-left" style={{ margin: 10 }}>
          <div className="flex flex-col gap-2">
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "11px",
                fontWeight: 600,
                color: "var(--color-text-muted)",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
                marginBottom: "8px",
              }}
            >
              {hasGraphData ? "Live Network Data" : "Default Network Topology"}
            </div>
            <Button
              size="sm"
              onClick={handleAddNode}
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
            >
              <IconPlus size={14} />
              Add Node
            </Button>
            {nodes.some((n) => n.selected) && (
              <Button
                size="sm"
                variant="destructive"
                onClick={handleDeleteSelected}
                className="gap-1.5 shadow-md"
              >
                <IconTrash size={14} />
                Delete Selected
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleClearAll}
              className="gap-1.5"
            >
              <IconTrash size={14} />
              Clear All
            </Button>
          </div>
        </Panel>

        {/* Top-right panel: Status badge */}
        <Panel position="top-right" style={{ margin: 10 }}>
          <Badge
            variant={isAttack ? "destructive" : "default"}
            className={`flex items-center gap-2 px-3 py-1.5 font-semibold shadow-md ${
              isAttack
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-green-50 text-green-700 border-green-200"
            }`}
          >
            {isAttack ? (
              <IconAlertTriangle size={14} />
            ) : (
              <IconShieldCheck size={14} />
            )}
            {detection.status}
          </Badge>
        </Panel>

        {/* Bottom-left panel: Node and edge count */}
        <Panel position="bottom-left" style={{ margin: 10 }}>
          <Badge
            variant="secondary"
            className="flex items-center gap-2 px-3 py-1.5 shadow-md"
          >
            {nodes.length} nodes &middot; {edges.length} edges
          </Badge>
        </Panel>
      </ReactFlow>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-white">
              <IconAlertTriangle size={18} />
              Delete Selected Node?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/80">
              Are you sure you want to delete the selected node? This will
              also remove all connections to and from the selected node.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={cancelDelete}
              className="border-white/30 text-white hover:cursor-pointer hover:bg-white/10"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 hover:cursor-pointer text-white"
            >
              <IconTrash size={14} className="mr-1" />
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default NetworkGraph;
