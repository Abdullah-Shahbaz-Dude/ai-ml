"use client";
import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  DEPENDENCY_NODES, 
  DEPENDENCY_LINKS, 
  DependencyNode, 
  DependencyLink, 
  NodeCategory,
  NestedSubTopic 
} from '@/lib/ai-lab/stemAiDependencies';
import { renderLatexToHtml, parseMathMarkdown } from '@/lib/katexHelper';
export type PageId = string;
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Search, 
  Sparkles, 
  BookOpen, 
  ArrowRight, 
  Check, 
  Copy, 
  Info, 
  Layers, 
  Share2, 
  Network, 
  Cpu, 
  Atom, 
  Terminal, 
  Bot, 
  ExternalLink, 
  Filter, 
  Maximize2, 
  Minimize2, 
  Table, 
  CheckCircle2, 
  AlertTriangle, 
  GraduationCap, 
  Briefcase, 
  HelpCircle, 
  Code2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  X,
  SlidersHorizontal,
  Compass,
  Eye,
  Flame,
  Zap,
  ArrowUpRight
} from 'lucide-react';

export interface DependencyGraphProps {
  onNavigate: (page: PageId) => void;
  onOpenChapterDetail?: (chapterKey: string, meta?: any) => void;
  onOpenLessonDetail?: (lesson: any, stageId: number, stageTitle: string) => void;
}

type LayoutMode = 'bipartite' | 'force' | 'matrix';
type NodePanelTab = 'summary' | 'subtopics' | 'bridges' | 'traps';

export const DependencyGraph: React.FC<DependencyGraphProps> = ({
  onNavigate,
  onOpenChapterDetail,
  onOpenLessonDetail,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const graphCardRef = useRef<HTMLDivElement | null>(null);

  // Layout and Display States
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('bipartite');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedAiDomain, setSelectedAiDomain] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedNode, setSelectedNode] = useState<DependencyNode | null>(null);
  const [selectedLink, setSelectedLink] = useState<DependencyLink | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPanelExpanded, setIsPanelExpanded] = useState(false);
  const [showSatellites, setShowSatellites] = useState(true);

  // Side-panel tabs and subtopic inspection states
  const [nodePanelTab, setNodePanelTab] = useState<NodePanelTab>('summary');
  const [selectedSubtopicId, setSelectedSubtopicId] = useState<string | null>(null);
  const [expandedSubtopics, setExpandedSubtopics] = useState<Record<string, boolean>>({});
  const [subtopicSearch, setSubtopicSearch] = useState('');

  // Zoom reference
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Filtered dataset
  const filteredNodes = useMemo(() => {
    return DEPENDENCY_NODES.filter((node) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery = 
          node.name.toLowerCase().includes(q) ||
          node.summary.toLowerCase().includes(q) ||
          node.gradeOrStage.toLowerCase().includes(q) ||
          (node.boardTextbookTopic && node.boardTextbookTopic.toLowerCase().includes(q)) ||
          node.tags.some((t) => t.toLowerCase().includes(q)) ||
          node.specificStemConcepts.some((c) => c.toLowerCase().includes(q)) ||
          node.realWorldAiApplications.some((a) => a.toLowerCase().includes(q)) ||
          node.subtopics.some((s) => s.title.toLowerCase().includes(q) || s.stemConcept.toLowerCase().includes(q) || s.aiApplication.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // STEM Subject filter
      if (node.type === 'stem' && selectedSubject !== 'all') {
        if (node.category !== selectedSubject) return false;
      }

      // Grade Level filter
      if (node.type === 'stem' && selectedGrade !== 'all') {
        if (!node.gradeOrStage.includes(selectedGrade)) return false;
      }

      // AI Domain filter
      if (node.type === 'ai' && selectedAiDomain !== 'all') {
        if (node.category !== selectedAiDomain) return false;
      }

      // Difficulty filter
      if (selectedDifficulty !== 'all') {
        if (node.difficulty !== selectedDifficulty) return false;
      }

      return true;
    });
  }, [searchQuery, selectedSubject, selectedGrade, selectedAiDomain, selectedDifficulty]);

  const activeNodeIds = useMemo(() => {
    return new Set(filteredNodes.map((n) => n.id));
  }, [filteredNodes]);

  const filteredLinks = useMemo(() => {
    return DEPENDENCY_LINKS.filter((link) => {
      const srcId = typeof link.source === 'object' ? link.source.id : link.source;
      const tgtId = typeof link.target === 'object' ? link.target.id : link.target;
      return activeNodeIds.has(srcId) && activeNodeIds.has(tgtId);
    });
  }, [activeNodeIds]);

  // Set default selected node on first load if none selected
  useEffect(() => {
    if (!selectedNode && DEPENDENCY_NODES.length > 0) {
      setSelectedNode(DEPENDENCY_NODES[0]);
    }
  }, []);

  // Initialize all subtopics as expanded when a node is selected
  useEffect(() => {
    if (selectedNode) {
      const initialExpanded: Record<string, boolean> = {};
      selectedNode.subtopics.forEach((sub, idx) => {
        // Expand first subtopic by default, or all if selectedSubtopicId matches
        initialExpanded[sub.id] = selectedSubtopicId ? sub.id === selectedSubtopicId : idx === 0;
      });
      setExpandedSubtopics(initialExpanded);
      setSubtopicSearch('');
    }
  }, [selectedNode?.id]);

  // If a subtopic is explicitly clicked, ensure it's expanded and switched to subtopics tab
  useEffect(() => {
    if (selectedSubtopicId) {
      setExpandedSubtopics((prev) => ({
        ...prev,
        [selectedSubtopicId]: true
      }));
      setNodePanelTab('subtopics');
    }
  }, [selectedSubtopicId]);

  // Compute connections for the selected or hovered node
  const activeConnections = useMemo(() => {
    const focusId = hoveredNodeId || selectedNode?.id;
    if (!focusId) return { nodeIds: new Set<string>(), linkIndices: new Set<number>() };

    const nodeIds = new Set<string>([focusId]);
    const linkIndices = new Set<number>();

    filteredLinks.forEach((link, idx) => {
      const srcId = typeof link.source === 'object' ? link.source.id : link.source;
      const tgtId = typeof link.target === 'object' ? link.target.id : link.target;
      if (srcId === focusId || tgtId === focusId) {
        nodeIds.add(srcId);
        nodeIds.add(tgtId);
        linkIndices.add(idx);
      }
    });

    return { nodeIds, linkIndices };
  }, [hoveredNodeId, selectedNode, filteredLinks]);

  // Color mapping for node categories
  const getCategoryColor = (category: NodeCategory) => {
    switch (category) {
      case 'stem-physics':
        return '#0284c7'; // Sky Blue
      case 'stem-math':
        return '#059669'; // Emerald
      case 'stem-cs':
        return '#7c3aed'; // Purple
      case 'stem-chem':
        return '#d97706'; // Amber
      case 'ai-core':
        return '#4f46e5'; // Indigo
      case 'ai-vision':
        return '#06b6d4'; // Cyan
      case 'ai-nlp':
        return '#8b5cf6'; // Violet
      case 'ai-mlops':
        return '#e11d48'; // Rose
      default:
        return '#64748b'; // Slate
    }
  };

  // Direct Navigation Handler
  const handleNavigateToNode = (node: DependencyNode) => {
    if (node.type === 'stem' && node.chapterTarget && onOpenChapterDetail) {
      onOpenChapterDetail(node.chapterTarget.chapterKey, node.chapterTarget.meta);
    } else if (node.type === 'ai' && node.lessonTarget && onOpenLessonDetail) {
      onOpenLessonDetail(
        node.lessonTarget.lesson,
        node.lessonTarget.stageId,
        node.lessonTarget.stageTitle
      );
    } else if (node.type === 'stem') {
      onNavigate('academic');
    } else {
      onNavigate('ai-ml');
    }
  };

  // Toggle single subtopic expansion
  const toggleSubtopic = (id: string) => {
    setExpandedSubtopics((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Expand or collapse all subtopics
  const toggleAllSubtopics = (expand: boolean) => {
    if (!selectedNode) return;
    const next: Record<string, boolean> = {};
    selectedNode.subtopics.forEach((s) => {
      next[s.id] = expand;
    });
    setExpandedSubtopics(next);
  };

  // Main D3 Rendering Effect
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || layoutMode === 'matrix') return;

    const width = 980;
    const height = 660;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    // Create defs for arrowheads, drop-shadows and linear gradients
    const defs = svg.append('defs');

    // Glow filter
    const filter = defs.append('filter')
      .attr('id', 'glow-filter')
      .attr('x', '-30%')
      .attr('y', '-30%')
      .attr('width', '160%')
      .attr('height', '160%');
    filter.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'blur');
    filter.append('feComposite')
      .attr('in', 'SourceGraphic')
      .attr('in2', 'blur')
      .attr('operator', 'over');

    // Arrow markers
    defs.append('marker')
      .attr('id', 'dep-arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 24)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8,0L0,4')
      .attr('fill', '#94a3b8');

    defs.append('marker')
      .attr('id', 'dep-arrow-active')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('markerWidth', 7)
      .attr('markerHeight', 7)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8,0L0,4')
      .attr('fill', '#4f46e5');

    // Main graph group that gets transformed by Zoom
    const g = svg.append('g').attr('class', 'main-graph');

    // Background subtle grid
    const gridPattern = defs.append('pattern')
      .attr('id', 'dep-grid')
      .attr('width', 40)
      .attr('height', 40)
      .attr('patternUnits', 'userSpaceOnUse');
    gridPattern.append('path')
      .attr('d', 'M 40 0 L 0 0 0 40')
      .attr('fill', 'none')
      .attr('stroke', '#f1f5f9')
      .attr('stroke-width', '1');

    g.append('rect')
      .attr('x', -width * 2)
      .attr('y', -height * 2)
      .attr('width', width * 5)
      .attr('height', height * 5)
      .attr('fill', 'url(#dep-grid)')
      .style('opacity', 0.85);

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 2.8])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Clone nodes and links for simulation mutation
    const nodes: DependencyNode[] = filteredNodes.map((d) => ({ ...d }));
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    const links = filteredLinks
      .map((l) => {
        const s = nodeMap.get(typeof l.source === 'object' ? l.source.id : l.source);
        const t = nodeMap.get(typeof l.target === 'object' ? l.target.id : l.target);
        if (s && t) {
          return {
            ...l,
            source: s,
            target: t,
          };
        }
        return null;
      })
      .filter((l): l is DependencyLink & { source: DependencyNode; target: DependencyNode } => l !== null);

    // ==========================================
    // LAYOUT 1: BIPARTITE BRIDGE (Columns)
    // ==========================================
    if (layoutMode === 'bipartite') {
      const stemNodes = nodes.filter((n) => n.type === 'stem');
      const aiNodes = nodes.filter((n) => n.type === 'ai');

      const stemColX = 180;
      const aiColX = width - 180;

      const stemSpacing = (height - 110) / Math.max(stemNodes.length, 1);
      stemNodes.forEach((n, i) => {
        n.x = stemColX;
        n.y = 65 + i * stemSpacing;
        n.fx = stemColX;
        n.fy = n.y;
      });

      const aiSpacing = (height - 110) / Math.max(aiNodes.length, 1);
      aiNodes.forEach((n, i) => {
        n.x = aiColX;
        n.y = 65 + i * aiSpacing;
        n.fx = aiColX;
        n.fy = n.y;
      });

      // Header labels for columns
      const headerGroup = g.append('g').attr('class', 'column-headers');

      // STEM Column Header
      headerGroup.append('rect')
        .attr('x', stemColX - 130)
        .attr('y', 14)
        .attr('width', 260)
        .attr('height', 30)
        .attr('rx', 10)
        .attr('fill', '#f0fdf4')
        .attr('stroke', '#86efac')
        .attr('stroke-width', 1.5);

      headerGroup.append('text')
        .attr('x', stemColX)
        .attr('y', 33)
        .attr('text-anchor', 'middle')
        .attr('fill', '#166534')
        .attr('font-size', '12px')
        .attr('font-weight', '700')
        .text('Pakistani 9th–12th STEM Foundations');

      // AI Column Header
      headerGroup.append('rect')
        .attr('x', aiColX - 130)
        .attr('y', 14)
        .attr('width', 260)
        .attr('height', 30)
        .attr('rx', 10)
        .attr('fill', '#eef2ff')
        .attr('stroke', '#a5b4fc')
        .attr('stroke-width', 1.5);

      headerGroup.append('text')
        .attr('x', aiColX)
        .attr('y', 33)
        .attr('text-anchor', 'middle')
        .attr('fill', '#3730a3')
        .attr('font-size', '12px')
        .attr('font-weight', '700')
        .text('Applied AI / ML Career Track');
    }

    // ==========================================
    // FORCE SIMULATION (Both layouts)
    // ==========================================
    const simulation = d3.forceSimulation<DependencyNode>(nodes)
      .force('link', d3.forceLink<DependencyNode, any>(links)
        .id((d) => d.id)
        .distance(layoutMode === 'bipartite' ? 320 : 130)
        .strength(layoutMode === 'bipartite' ? 0.05 : 0.45)
      )
      .force('charge', d3.forceManyBody().strength(layoutMode === 'bipartite' ? -60 : -340))
      .force('collide', d3.forceCollide().radius(layoutMode === 'bipartite' ? 24 : 46))
      .alphaDecay(layoutMode === 'bipartite' ? 0.1 : 0.04);

    if (layoutMode === 'force') {
      simulation
        .force('center', d3.forceCenter(width / 2, height / 2 + 10))
        .force('x', d3.forceX(width / 2).strength(0.08))
        .force('y', d3.forceY(height / 2).strength(0.08));
    }

    // Links Rendering
    const linkGroup = g.append('g').attr('class', 'links');

    const linkPaths = linkGroup.selectAll<SVGPathElement, DependencyLink & { source: DependencyNode; target: DependencyNode }>('path')
      .data(links)
      .enter()
      .append('path')
      .attr('class', 'dep-link')
      .attr('fill', 'none')
      .attr('stroke-linecap', 'round')
      .attr('cursor', 'pointer')
      .attr('stroke', (d, i) => {
        const isConnected = activeConnections.linkIndices.has(i);
        return isConnected ? '#4f46e5' : '#cbd5e1';
      })
      .attr('stroke-width', (d, i) => {
        const isConnected = activeConnections.linkIndices.has(i);
        return isConnected ? Math.max(d.strength * 2.2, 2.5) : Math.max(d.strength * 1.5, 1.8);
      })
      .attr('stroke-dasharray', (d) => {
        if (d.strength === 1) return '4,4';
        return 'none';
      })
      .attr('opacity', (d, i) => {
        if (activeConnections.linkIndices.size === 0) return 0.55;
        return activeConnections.linkIndices.has(i) ? 0.95 : 0.12;
      })
      .attr('marker-end', (d, i) => {
        const isConnected = activeConnections.linkIndices.has(i);
        return isConnected ? 'url(#dep-arrow-active)' : 'url(#dep-arrow)';
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedLink(d);
        const originalSource = DEPENDENCY_NODES.find((n) => n.id === d.source.id);
        if (originalSource) setSelectedNode(originalSource);
      })
      .on('mouseenter', (event, d) => {
        d3.select(event.currentTarget as SVGPathElement)
          .attr('stroke', '#6366f1')
          .attr('stroke-width', 3.5)
          .attr('opacity', 1);
      })
      .on('mouseleave', (event, d) => {
        const idx = links.indexOf(d);
        const isConnected = activeConnections.linkIndices.has(idx);
        d3.select(event.currentTarget as SVGPathElement)
          .attr('stroke', isConnected ? '#4f46e5' : '#cbd5e1')
          .attr('stroke-width', isConnected ? Math.max(d.strength * 2.2, 2.5) : Math.max(d.strength * 1.5, 1.8))
          .attr('opacity', isConnected ? 0.95 : 0.12);
      });

    // Group for Nested Sub-Topic Satellites (Rendered behind or around selected node)
    const satelliteGroup = g.append('g').attr('class', 'satellites-group');

    // Nodes Rendering
    const nodeGroup = g.append('g').attr('class', 'nodes');

    const nodeG = nodeGroup.selectAll<SVGGElement, DependencyNode>('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node-item')
      .attr('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        const original = DEPENDENCY_NODES.find((n) => n.id === d.id);
        if (original) {
          setSelectedNode(original);
          setSelectedSubtopicId(null);
        }
        setSelectedLink(null);
      })
      .on('dblclick', (event, d) => {
        event.stopPropagation();
        const original = DEPENDENCY_NODES.find((n) => n.id === d.id);
        if (original) handleNavigateToNode(original);
      })
      .on('mouseenter', (event, d) => {
        setHoveredNodeId(d.id);
      })
      .on('mouseleave', () => {
        setHoveredNodeId(null);
      });

    // Node drag handlers (enabled in force mode)
    if (layoutMode === 'force') {
      const drag = d3.drag<SVGGElement, DependencyNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        });

      nodeG.call(drag);
    }

    // Node outer selection halo circle
    nodeG.append('circle')
      .attr('r', 26)
      .attr('fill', 'none')
      .attr('stroke-width', 3)
      .attr('stroke', (d) => getCategoryColor(d.category))
      .attr('opacity', (d) => {
        const isSelected = selectedNode?.id === d.id;
        const isHovered = hoveredNodeId === d.id;
        return isSelected || isHovered ? 0.95 : 0;
      })
      .attr('filter', 'url(#glow-filter)');

    // Node main circle
    nodeG.append('circle')
      .attr('r', 20)
      .attr('fill', '#ffffff')
      .attr('stroke-width', 2.5)
      .attr('stroke', (d) => getCategoryColor(d.category))
      .attr('filter', 'drop-shadow(0 2px 5px rgba(0,0,0,0.1))');

    // Node icon (emoji / symbol)
    nodeG.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', '16px')
      .text((d) => d.icon);

    // Nested Sub-Topics Count Micro-Badge on Node
    const badgeG = nodeG.append('g')
      .attr('transform', 'translate(14, -14)')
      .attr('title', (d) => `${d.subtopics.length} Nested Sub-Topics`);

    badgeG.append('circle')
      .attr('r', 8.5)
      .attr('fill', (d) => getCategoryColor(d.category))
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5)
      .attr('filter', 'drop-shadow(0 1px 2px rgba(0,0,0,0.15))');

    badgeG.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('fill', '#ffffff')
      .attr('font-size', '8.5px')
      .attr('font-weight', '800')
      .attr('font-family', 'sans-serif')
      .text((d) => d.subtopics ? d.subtopics.length : 0);

    // Node label badge
    const labelGroup = nodeG.append('g').attr('class', 'node-labels');

    labelGroup.each(function(d) {
      const el = d3.select(this);
      const isStem = d.type === 'stem';
      const labelX = layoutMode === 'bipartite' ? (isStem ? -30 : 30) : 0;
      const labelY = layoutMode === 'bipartite' ? 0 : 32;
      const textAnchor = layoutMode === 'bipartite' ? (isStem ? 'end' : 'start') : 'middle';

      el.append('text')
        .attr('x', labelX)
        .attr('y', labelY - 2)
        .attr('text-anchor', textAnchor)
        .attr('font-size', '11.5px')
        .attr('font-weight', '700')
        .attr('fill', '#0f172a')
        .text(d.shortName);

      el.append('text')
        .attr('x', labelX)
        .attr('y', labelY + 13)
        .attr('text-anchor', textAnchor)
        .attr('font-size', '9.5px')
        .attr('font-mono', 'true')
        .attr('fill', '#64748b')
        .text(d.gradeOrStage.split('(')[0].trim());
    });

    // Render Satellite Sub-Topics around Selected Node if enabled
    const renderSatellites = () => {
      satelliteGroup.selectAll('*').remove();
      if (!showSatellites || !selectedNode) return;

      const targetD3Node = nodes.find((n) => n.id === selectedNode.id);
      if (!targetD3Node || targetD3Node.x === undefined || targetD3Node.y === undefined) return;

      const px = targetD3Node.x;
      const py = targetD3Node.y;
      const isStem = targetD3Node.type === 'stem';
      const subs = targetD3Node.subtopics || [];
      if (subs.length === 0) return;

      subs.forEach((sub, sIdx) => {
        let sx = px;
        let sy = py;

        if (layoutMode === 'bipartite') {
          // In bipartite mode, branch out toward the center gap
          const xOffset = isStem ? 95 : -95;
          const yOffset = (sIdx - (subs.length - 1) / 2) * 28;
          sx = px + xOffset;
          sy = py + yOffset;
        } else {
          // In force mode, orbit radially around node
          const angle = (sIdx / subs.length) * 2 * Math.PI - Math.PI / 2;
          const orbitR = 64;
          sx = px + Math.cos(angle) * orbitR;
          sy = py + Math.sin(angle) * orbitR;
        }

        const isCurrentSub = selectedSubtopicId === sub.id;

        // Connecting dashed curve from parent to satellite
        const curvePath = d3.path();
        curvePath.moveTo(px, py);
        curvePath.quadraticCurveTo((px + sx) / 2, (py + sy) / 2, sx, sy);

        satelliteGroup.append('path')
          .attr('d', curvePath.toString())
          .attr('fill', 'none')
          .attr('stroke', isCurrentSub ? '#4f46e5' : '#94a3b8')
          .attr('stroke-width', isCurrentSub ? 2 : 1.2)
          .attr('stroke-dasharray', '3,3')
          .attr('opacity', 0.85);

        // Satellite interactive node group
        const satG = satelliteGroup.append('g')
          .attr('transform', `translate(${sx}, ${sy})`)
          .attr('cursor', 'pointer')
          .attr('class', 'satellite-node')
          .on('click', (event) => {
            event.stopPropagation();
            setSelectedSubtopicId(sub.id);
            setNodePanelTab('subtopics');
            setExpandedSubtopics((prev) => ({
              ...prev,
              [sub.id]: true
            }));
          });

        // Pill background
        const titleText = sub.title.length > 24 ? sub.title.substring(0, 22) + '...' : sub.title;
        const pillWidth = Math.max(titleText.length * 5.8 + 24, 75);

        satG.append('rect')
          .attr('x', -pillWidth / 2)
          .attr('y', -10)
          .attr('width', pillWidth)
          .attr('height', 20)
          .attr('rx', 6)
          .attr('fill', isCurrentSub ? '#eef2ff' : '#ffffff')
          .attr('stroke', isCurrentSub ? '#4f46e5' : '#cbd5e1')
          .attr('stroke-width', isCurrentSub ? 1.8 : 1)
          .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.06))');

        // Subtopic mini index dot
        satG.append('circle')
          .attr('cx', -pillWidth / 2 + 8)
          .attr('cy', 0)
          .attr('r', 3)
          .attr('fill', isCurrentSub ? '#4f46e5' : getCategoryColor(targetD3Node.category));

        // Subtopic title text
        satG.append('text')
          .attr('x', -pillWidth / 2 + 15)
          .attr('y', 3.5)
          .attr('text-anchor', 'start')
          .attr('fill', isCurrentSub ? '#312e81' : '#1e293b')
          .attr('font-size', '8.5px')
          .attr('font-weight', isCurrentSub ? '700' : '600')
          .text(titleText);
      });
    };

    // Update positions on tick
    simulation.on('tick', () => {
      linkPaths.attr('d', (d: any) => {
        if (!d.source || !d.target) return '';
        const sx = d.source.x;
        const sy = d.source.y;
        const tx = d.target.x;
        const ty = d.target.y;

        if (layoutMode === 'bipartite') {
          // Smooth horizontal S-curve
          const dx = tx - sx;
          const mx = sx + dx * 0.5;
          return `M ${sx + 22} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${tx - 22} ${ty}`;
        } else {
          return `M ${sx} ${sy} L ${tx} ${ty}`;
        }
      });

      nodeG.attr('transform', (d) => `translate(${d.x || 0}, ${d.y || 0})`);
      renderSatellites();
    });

    // Click background to deselect link
    svg.on('click', () => {
      setSelectedLink(null);
    });

    return () => {
      simulation.stop();
    };
  }, [filteredNodes, filteredLinks, layoutMode, selectedNode, hoveredNodeId, activeConnections, showSatellites, selectedSubtopicId]);

  // Zoom control helpers
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 1.25);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 0.8);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(400).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    }
  };

  // Copy code helper
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Connected links for the selected node
  const selectedNodeLinks = useMemo(() => {
    if (!selectedNode) return [];
    return DEPENDENCY_LINKS.filter((l) => {
      const srcId = typeof l.source === 'object' ? l.source.id : l.source;
      const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
      return srcId === selectedNode.id || tgtId === selectedNode.id;
    });
  }, [selectedNode]);

  // Filtered subtopics based on user in-panel search
  const filteredSubtopics = useMemo(() => {
    if (!selectedNode) return [];
    if (!subtopicSearch.trim()) return selectedNode.subtopics;
    const q = subtopicSearch.toLowerCase();
    return selectedNode.subtopics.filter((sub) =>
      sub.title.toLowerCase().includes(q) ||
      sub.stemConcept.toLowerCase().includes(q) ||
      sub.aiApplication.toLowerCase().includes(q) ||
      (sub.formula && sub.formula.toLowerCase().includes(q))
    );
  }, [selectedNode, subtopicSearch]);

  return (
    <div 
      ref={graphCardRef}
      className={`bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden mb-12 transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none mb-0' : ''
      }`}
    >
      {/* ========================================================= */}
      {/* TOP HEADER & CONTROL TOOLBAR */}
      {/* ========================================================= */}
      <div className="bg-gradient-to-r from-stone-900 via-indigo-950 to-stone-900 text-white p-5 border-b border-stone-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shrink-0 shadow-inner">
              <Network className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  D3.js Live Dependency Graph
                </span>
                <span className="text-[11px] text-stone-400 hidden sm:inline">
                  • Nested Sub-Topics & Interactive Side-Panel Crosswalk
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2 mt-0.5">
                <span>STEM ⇄ AI Interdependency Knowledge Graph</span>
              </h2>
            </div>
          </div>

          {/* Mode Switcher & Metric Badges */}
          <div className="flex items-center gap-2 flex-wrap self-end md:self-center">
            {/* Satellite Subtopic Orbit Toggle */}
            <button
              onClick={() => setShowSatellites(!showSatellites)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                showSatellites
                  ? 'bg-indigo-600/40 text-indigo-200 border-indigo-500/60'
                  : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-200'
              }`}
              title="Toggle Sub-Topic satellite nodes orbiting around the active topic"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Orbit Satellites</span>
            </button>

            {/* Layout Toggle */}
            <div className="inline-flex p-1 bg-stone-800/90 rounded-xl border border-stone-700/80 text-xs">
              <button
                onClick={() => setLayoutMode('bipartite')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  layoutMode === 'bipartite'
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-stone-300 hover:text-white'
                }`}
                title="Bipartite Bridge: Left STEM, Right AI"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Bipartite Flow</span>
              </button>
              <button
                onClick={() => setLayoutMode('force')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  layoutMode === 'force'
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-stone-300 hover:text-white'
                }`}
                title="Force-Directed Organic Network"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Force Web</span>
              </button>
              <button
                onClick={() => setLayoutMode('matrix')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  layoutMode === 'matrix'
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-stone-300 hover:text-white'
                }`}
                title="Curriculum Matrix Heatmap"
              >
                <Table className="w-3.5 h-3.5" />
                <span>Matrix Heatmap</span>
              </button>
            </div>

            {/* Reset Zoom Button */}
            {layoutMode !== 'matrix' && (
              <button
                onClick={handleResetZoom}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 transition-all cursor-pointer"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 transition-all cursor-pointer"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Graph"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="mt-4 pt-3 border-t border-stone-800/80 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs">
          {/* Search bar */}
          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic, sub-topic, formula, or concept..."
              className="w-full bg-stone-800/80 border border-stone-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-stone-400 focus:outline-none focus:border-indigo-400"
            />
          </div>

          {/* Quick Filter Selectors */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
            {/* Subject Filter */}
            <div className="flex items-center gap-1 shrink-0 bg-stone-800/80 px-2 py-1 rounded-xl border border-stone-700">
              <span className="text-stone-400 text-[11px]">Subject:</span>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="bg-transparent text-white font-medium text-xs border-none outline-none cursor-pointer"
              >
                <option value="all" className="bg-stone-900 text-white">All Subjects</option>
                <option value="stem-physics" className="bg-stone-900 text-sky-400">Physics (9–12)</option>
                <option value="stem-math" className="bg-stone-900 text-emerald-400">Mathematics (9–12)</option>
                <option value="stem-cs" className="bg-stone-900 text-purple-400">CompSci (9–12)</option>
                <option value="stem-chem" className="bg-stone-900 text-amber-400">Chemistry (11–12)</option>
              </select>
            </div>

            {/* Grade Level Filter */}
            <div className="flex items-center gap-1 shrink-0 bg-stone-800/80 px-2 py-1 rounded-xl border border-stone-700">
              <span className="text-stone-400 text-[11px]">Grade:</span>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="bg-transparent text-white font-medium text-xs border-none outline-none cursor-pointer"
              >
                <option value="all" className="bg-stone-900 text-white">All Grades (9–12)</option>
                <option value="Class 9" className="bg-stone-900 text-stone-200">Class 9 (Matric I)</option>
                <option value="Class 10" className="bg-stone-900 text-stone-200">Class 10 (Matric II)</option>
                <option value="Class 11" className="bg-stone-900 text-stone-200">Class 11 (FSc I)</option>
                <option value="Class 12" className="bg-stone-900 text-stone-200">Class 12 (FSc II)</option>
              </select>
            </div>

            {/* AI Domain Filter */}
            <div className="flex items-center gap-1 shrink-0 bg-stone-800/80 px-2 py-1 rounded-xl border border-stone-700">
              <span className="text-stone-400 text-[11px]">AI Track:</span>
              <select
                value={selectedAiDomain}
                onChange={(e) => setSelectedAiDomain(e.target.value)}
                className="bg-transparent text-white font-medium text-xs border-none outline-none cursor-pointer"
              >
                <option value="all" className="bg-stone-900 text-white">All AI Domains</option>
                <option value="ai-core" className="bg-stone-900 text-indigo-400">Core Deep Learning</option>
                <option value="ai-nlp" className="bg-stone-900 text-violet-400">NLP & LLMs</option>
                <option value="ai-vision" className="bg-stone-900 text-cyan-400">Computer Vision</option>
                <option value="ai-mlops" className="bg-stone-900 text-rose-400">Applied MLOps & Hardware</option>
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1 shrink-0 bg-stone-800/80 px-2 py-1 rounded-xl border border-stone-700">
              <span className="text-stone-400 text-[11px]">Level:</span>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="bg-transparent text-white font-medium text-xs border-none outline-none cursor-pointer"
              >
                <option value="all" className="bg-stone-900 text-white">All Levels</option>
                <option value="Foundation" className="bg-stone-900 text-emerald-400">Foundation</option>
                <option value="Intermediate" className="bg-stone-900 text-amber-400">Intermediate</option>
                <option value="Advanced" className="bg-stone-900 text-rose-400">Advanced</option>
                <option value="Frontier" className="bg-stone-900 text-purple-400">Frontier</option>
              </select>
            </div>

            {/* Clear Filters */}
            {(selectedSubject !== 'all' || selectedGrade !== 'all' || selectedAiDomain !== 'all' || selectedDifficulty !== 'all' || searchQuery !== '') && (
              <button
                onClick={() => {
                  setSelectedSubject('all');
                  setSelectedGrade('all');
                  setSelectedAiDomain('all');
                  setSelectedDifficulty('all');
                  setSearchQuery('');
                }}
                className="text-[11px] text-indigo-300 hover:text-white underline cursor-pointer shrink-0 ml-1"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MAIN VIEWPORT BODY */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        {/* Left: D3 Graph Canvas or Matrix View */}
        <div className={`${isPanelExpanded ? 'lg:col-span-7' : 'lg:col-span-8'} bg-stone-50/50 p-2 sm:p-4 relative flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 transition-all`}>
          {/* Zoom & Quick Controls Floating Dock */}
          {layoutMode !== 'matrix' && (
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border border-stone-200 shadow-sm">
              <button
                onClick={handleZoomIn}
                className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-600 hover:text-stone-900 transition-all cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={handleZoomOut}
                className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-600 hover:text-stone-900 transition-all cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetZoom}
                className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-600 hover:text-stone-900 transition-all cursor-pointer"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Interactive Instructions Dock */}
          <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-stone-200 shadow-xs text-[11px] text-stone-600 flex items-center gap-2 pointer-events-none">
            <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>
              <strong>Single-click:</strong> Open side-panel summary & sub-topics • <strong>Double-click:</strong> Jump to syllabus chapter / lesson
            </span>
          </div>

          {/* Rendering: D3 SVG or Matrix Heatmap */}
          {layoutMode === 'matrix' ? (
            /* Matrix Heatmap View */
            <div className="w-full h-full min-h-[560px] overflow-auto p-4 bg-white rounded-2xl border border-stone-200">
              <div className="mb-4">
                <h4 className="text-sm font-bold text-stone-900">
                  Cross-Discipline Interdependency Matrix
                </h4>
                <p className="text-xs text-stone-500">
                  Rows represent 9th–12th STEM Foundations; Columns represent applied AI / ML Career Track systems.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr>
                      <th className="p-2 border border-stone-200 bg-stone-100 text-left font-bold text-stone-700 min-w-[190px]">
                        STEM Foundation (9th–12th)
                      </th>
                      {DEPENDENCY_NODES.filter((n) => n.type === 'ai').map((aiNode) => (
                        <th
                          key={aiNode.id}
                          className="p-2 border border-stone-200 bg-indigo-50/60 text-center font-bold text-indigo-900 min-w-[105px]"
                        >
                          <span className="block text-sm">{aiNode.icon}</span>
                          <span className="block text-[10px] leading-tight truncate">{aiNode.shortName}</span>
                          <span className="inline-block mt-0.5 px-1 py-0.2 rounded bg-indigo-100/80 text-[8px] text-indigo-700 font-mono">
                            {aiNode.subtopics.length} subs
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DEPENDENCY_NODES.filter((n) => n.type === 'stem').map((stemNode) => (
                      <tr key={stemNode.id} className="hover:bg-stone-50">
                        <td className="p-2 border border-stone-200 font-semibold text-stone-800">
                          <button
                            onClick={() => {
                              setSelectedNode(stemNode);
                              setSelectedLink(null);
                            }}
                            className="text-left hover:text-indigo-600 flex items-center justify-between cursor-pointer w-full group"
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <span>{stemNode.icon}</span>
                              <span className="truncate">{stemNode.name}</span>
                            </span>
                            <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 font-mono shrink-0 ml-1">
                              {stemNode.subtopics.length} subs
                            </span>
                          </button>
                        </td>
                        {DEPENDENCY_NODES.filter((n) => n.type === 'ai').map((aiNode) => {
                          const link = DEPENDENCY_LINKS.find((l) => {
                            const sId = typeof l.source === 'object' ? l.source.id : l.source;
                            const tId = typeof l.target === 'object' ? l.target.id : l.target;
                            return (sId === stemNode.id && tId === aiNode.id) || (sId === aiNode.id && tId === stemNode.id);
                          });

                          return (
                            <td
                              key={aiNode.id}
                              className={`p-2 border border-stone-200 text-center transition-all ${
                                link
                                  ? 'bg-indigo-600 text-white font-bold cursor-pointer hover:bg-indigo-700 shadow-inner'
                                  : 'text-stone-300'
                              }`}
                              onClick={() => {
                                if (link) {
                                  setSelectedLink(link);
                                  setSelectedNode(stemNode);
                                }
                              }}
                              title={link ? `${stemNode.name} → ${aiNode.name}: ${link.relationship}` : undefined}
                            >
                              {link ? (
                                <span className="inline-flex items-center justify-center text-xs">
                                  {'★'.repeat(link.strength)}
                                </span>
                              ) : (
                                '·'
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* D3 SVG Viewport */
            <div ref={containerRef} className="w-full h-full min-h-[560px] flex items-center justify-center">
              <svg
                ref={svgRef}
                className="w-full h-full select-none cursor-grab active:cursor-grabbing"
                style={{ minHeight: '560px' }}
              />
            </div>
          )}
        </div>

        {/* Right: Deep Pedagogical Inspection Side-Panel */}
        <div className={`${isPanelExpanded ? 'lg:col-span-5' : 'lg:col-span-4'} bg-white p-4 sm:p-5 flex flex-col justify-between overflow-y-auto max-h-[820px] transition-all`}>
          {selectedLink ? (
            /* ========================================================= */
            /* SELECTED INTERDEPENDENCY LINK VIEW                        */
            /* ========================================================= */
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Active Bridge Link
                </span>
                <span className="text-xs font-mono text-amber-500 font-bold">
                  Coupling Strength: {'★'.repeat(selectedLink.strength)}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider block">
                  {selectedLink.relationship}
                </span>
                <h3 className="text-base font-bold text-stone-900 mt-0.5">
                  {(typeof selectedLink.source === 'object' ? selectedLink.source.name : selectedLink.source)}
                  <span className="text-stone-400 font-normal mx-1.5">→</span>
                  {(typeof selectedLink.target === 'object' ? selectedLink.target.name : selectedLink.target)}
                </h3>
              </div>

              {/* Curricular Bridge Rationale */}
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs text-stone-700 leading-relaxed">
                <div className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Curricular Bridge Rationale:</span>
                </div>
                <div
                  dangerouslySetInnerHTML={{
                    __html: parseMathMarkdown(selectedLink.explanation),
                  }}
                />
              </div>

              {/* Mathematical Formula Bridge */}
              {selectedLink.formulaBridge && (
                <div>
                  <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    Mathematical Formulation:
                  </label>
                  <div
                    className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 text-center overflow-x-auto text-xs"
                    dangerouslySetInnerHTML={{
                      __html: renderLatexToHtml(selectedLink.formulaBridge, true),
                    }}
                  />
                </div>
              )}

              {/* Practical Production Example */}
              <div>
                <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                  Practical Industry Application:
                </label>
                <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200/80 leading-relaxed">
                  {selectedLink.practicalExample}
                </p>
              </div>

              {/* 2026 Industry Impact */}
              {selectedLink.whyItMatters2026 && (
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-950">
                  <span className="font-bold text-emerald-800 block mb-0.5 flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Why It Matters in Modern AI (2026):</span>
                  </span>
                  <span>{selectedLink.whyItMatters2026}</span>
                </div>
              )}

              {/* Technical Interview Question */}
              {selectedLink.interviewQuestion && (
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950">
                  <span className="font-bold text-amber-800 block mb-0.5 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
                    <span>Technical Interview / Board Trap:</span>
                  </span>
                  <p className="font-medium text-amber-900 mb-1">
                    {selectedLink.interviewQuestion.question}
                  </p>
                  <p className="text-[11px] text-amber-800/90 leading-relaxed">
                    <strong>Answer:</strong> {selectedLink.interviewQuestion.answer}
                  </p>
                </div>
              )}

              {/* Runnable Code Snippet */}
              {selectedLink.codeSnippet && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
                      <Code2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Production Implementation:</span>
                    </label>
                    <button
                      onClick={() => handleCopyCode(selectedLink.codeSnippet!)}
                      className="text-[11px] text-stone-500 hover:text-stone-900 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600 font-bold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 rounded-xl bg-stone-900 text-stone-100 text-[11px] font-mono overflow-x-auto leading-relaxed border border-stone-800">
                    <code>{selectedLink.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Ask StackLync Tutor Button */}
              <button
                onClick={() => onNavigate('chat')}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                <span>Ask Ustadh StackLync About This Bridge</span>
              </button>
            </div>
          ) : selectedNode ? (
            /* ========================================================= */
            /* SELECTED NODE VIEW: COMPREHENSIVE SIDE-PANEL SUMMARY      */
            /* ========================================================= */
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Header Badges & Utility Bar */}
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${getCategoryColor(selectedNode.category)}15`,
                      color: getCategoryColor(selectedNode.category),
                    }}
                  >
                    {selectedNode.type === 'stem' ? '9th–12th STEM Concept' : 'AI / ML Career Track'}
                  </span>
                  <span className="text-[11px] font-mono text-stone-500 font-semibold">
                    {selectedNode.categoryLabel}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {/* Expand Panel Width Toggle */}
                  <button
                    onClick={() => setIsPanelExpanded(!isPanelExpanded)}
                    className="p-1 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-all cursor-pointer"
                    title={isPanelExpanded ? "Normal panel width" : "Widen side panel"}
                  >
                    {isPanelExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>

                  {/* Close / Deselect Node Button */}
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="p-1 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-all cursor-pointer"
                    title="Deselect topic"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Node Title Header with Subtopic Counter */}
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border shadow-xs"
                  style={{
                    borderColor: `${getCategoryColor(selectedNode.category)}40`,
                    backgroundColor: `${getCategoryColor(selectedNode.category)}10`,
                  }}
                >
                  {selectedNode.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-stone-900 leading-tight">
                      {selectedNode.name}
                    </h3>
                    <span className="px-2 py-0.2 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold font-mono">
                      {selectedNode.subtopics.length} Nested Sub-Topics
                    </span>
                  </div>
                  <span className="text-xs text-stone-500 font-medium block mt-0.5">
                    {selectedNode.gradeOrStage} • Level: <strong className="text-stone-700">{selectedNode.difficulty}</strong>
                  </span>
                </div>
              </div>

              {/* Direct Navigation Button (Prominent Call to Action) */}
              <button
                onClick={() => handleNavigateToNode(selectedNode)}
                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer border ${
                  selectedNode.type === 'stem'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500 hover:shadow-emerald-200'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-500 hover:shadow-indigo-200'
                }`}
                title="Navigate directly to complete curriculum chapter or module"
              >
                {selectedNode.type === 'stem' ? (
                  <>
                    <BookOpen className="w-4 h-4" />
                    <span>Open Full Textbook Chapter ({selectedNode.gradeOrStage.split('(')[0].trim()})</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Full Curriculum Lesson ({selectedNode.gradeOrStage})</span>
                  </>
                )}
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              {/* SIDE-PANEL INTERNAL TAB SELECTOR */}
              <div className="flex items-center gap-1 border-b border-stone-200 pb-1 text-xs">
                <button
                  onClick={() => setNodePanelTab('summary')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    nodePanelTab === 'summary'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Summary & Concepts</span>
                </button>

                <button
                  onClick={() => setNodePanelTab('subtopics')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    nodePanelTab === 'subtopics'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Nested Sub-Topics ({selectedNode.subtopics.length})</span>
                </button>

                <button
                  onClick={() => setNodePanelTab('bridges')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    nodePanelTab === 'bridges'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Bridges ({selectedNodeLinks.length})</span>
                </button>
              </div>

              {/* ========================================================= */}
              {/* TAB 1: SUMMARY & CONCEPTS (STEM CONCEPTS + AI APPS)       */}
              {/* ========================================================= */}
              {nodePanelTab === 'summary' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  {/* Summary Description */}
                  <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs text-stone-700 leading-relaxed">
                    <p className="font-medium text-stone-800 mb-1">
                      {selectedNode.summary}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      <strong>Industry Impact:</strong> {selectedNode.industryImpact}
                    </p>
                  </div>

                  {/* Board Reference / Syllabus Objective */}
                  {selectedNode.boardTextbookTopic && (
                    <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/70 text-xs">
                      <div className="font-bold text-emerald-900 mb-0.5 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Pakistani Textbook Curriculum Syllabus Grounding:</span>
                      </div>
                      <p className="text-emerald-950 font-medium">
                        {selectedNode.boardTextbookTopic}
                      </p>
                      {selectedNode.curriculumObjective && (
                        <p className="text-[11px] text-emerald-800 mt-1 pl-1 italic">
                          🎯 Learning Objective: {selectedNode.curriculumObjective}
                        </p>
                      )}
                    </div>
                  )}

                  {/* ======================================================= */}
                  {/* SPECIFIC STEM CONCEPTS INVOLVED (CRITICAL REQUIREMENT) */}
                  {/* ======================================================= */}
                  <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[11px] font-bold text-sky-950 uppercase tracking-wider flex items-center gap-1.5">
                        <Atom className="w-4 h-4 text-sky-600" />
                        <span>Specific STEM Concepts Involved ({selectedNode.specificStemConcepts.length}):</span>
                      </label>
                      <span className="text-[10px] font-mono font-bold text-sky-700 bg-sky-100/80 px-1.5 py-0.5 rounded">
                        Class 9–12 Syllabus
                      </span>
                    </div>

                    <div className="space-y-2">
                      {selectedNode.specificStemConcepts.map((concept, idx) => (
                        <div 
                          key={idx}
                          className="flex items-start gap-2.5 p-2 rounded-xl bg-white border border-sky-100 shadow-2xs text-xs text-stone-800"
                        >
                          <div className="w-5 h-5 rounded-lg bg-sky-100 text-sky-800 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <div className="leading-snug">
                            <span>{concept}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ======================================================= */}
                  {/* REAL-WORLD AI APPLICATIONS (CRITICAL REQUIREMENT)       */}
                  {/* ======================================================= */}
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[11px] font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                        <Cpu className="w-4 h-4 text-indigo-600" />
                        <span>Real-World AI & ML Applications ({selectedNode.realWorldAiApplications.length}):</span>
                      </label>
                      <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-100/80 px-1.5 py-0.5 rounded">
                        Production Frontier
                      </span>
                    </div>

                    <div className="space-y-2">
                      {selectedNode.realWorldAiApplications.map((app, idx) => (
                        <div 
                          key={idx}
                          className="flex items-start gap-2.5 p-2 rounded-xl bg-white border border-indigo-100 shadow-2xs text-xs text-stone-800"
                        >
                          <div className="w-5 h-5 rounded-lg bg-indigo-100 text-indigo-800 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <div className="leading-snug">
                            <span>{app}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Governing Equation */}
                  {selectedNode.coreFormula && (
                    <div>
                      <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                        Governing Mathematical Equation:
                      </label>
                      <div
                        className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-center overflow-x-auto text-xs"
                        dangerouslySetInnerHTML={{
                          __html: renderLatexToHtml(selectedNode.coreFormula, true),
                        }}
                      />
                    </div>
                  )}

                  {/* Real World Production Systems */}
                  {selectedNode.industrySystems && selectedNode.industrySystems.length > 0 && (
                    <div>
                      <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-purple-600" />
                        <span>Production Silicon & Systems:</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedNode.industrySystems.map((sys, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-lg bg-stone-100 text-stone-700 text-[10px] font-mono border border-stone-200"
                          >
                            {sys}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Common Board Student Trap Warning */}
                  {selectedNode.commonStudentTrap && (
                    <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950">
                      <span className="font-bold text-amber-800 block mb-0.5 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Common Student / Board Exam Pitfall:</span>
                      </span>
                      <p className="text-[11px] leading-relaxed">
                        {selectedNode.commonStudentTrap}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 2: NESTED SUB-TOPICS DRILL-DOWN (CRITICAL REQUIREMENT)*/}
              {/* ========================================================= */}
              {nodePanelTab === 'subtopics' && (
                <div className="space-y-3.5 animate-in fade-in duration-150">
                  {/* Subtopics Toolbar */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        value={subtopicSearch}
                        onChange={(e) => setSubtopicSearch(e.target.value)}
                        placeholder="Search nested sub-topics..."
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg pl-7 pr-2 py-1 text-[11px] text-stone-800 placeholder-stone-400 focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => toggleAllSubtopics(true)}
                        className="px-2 py-1 text-[10px] font-bold text-stone-600 hover:text-stone-900 bg-stone-100 rounded-lg cursor-pointer"
                      >
                        Expand All
                      </button>
                      <button
                        onClick={() => toggleAllSubtopics(false)}
                        className="px-2 py-1 text-[10px] font-bold text-stone-600 hover:text-stone-900 bg-stone-100 rounded-lg cursor-pointer"
                      >
                        Collapse All
                      </button>
                    </div>
                  </div>

                  {/* Subtopics Quick Chips Bar */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {selectedNode.subtopics.map((sub, idx) => (
                      <button
                        key={sub.id}
                        onClick={() => {
                          setSelectedSubtopicId(sub.id);
                          setExpandedSubtopics((prev) => ({ ...prev, [sub.id]: true }));
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                          selectedSubtopicId === sub.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {idx + 1}. {sub.title}
                      </button>
                    ))}
                  </div>

                  {/* Subtopic Accordion Cards */}
                  <div className="space-y-3">
                    {filteredSubtopics.map((sub, idx) => {
                      const isExpanded = expandedSubtopics[sub.id] ?? false;
                      const isHighlighted = selectedSubtopicId === sub.id;

                      return (
                        <div
                          key={sub.id}
                          className={`rounded-2xl border transition-all overflow-hidden ${
                            isHighlighted
                              ? 'border-indigo-500 ring-2 ring-indigo-200 bg-white shadow-sm'
                              : 'border-stone-200 bg-white hover:border-stone-300'
                          }`}
                        >
                          {/* Subtopic Header */}
                          <button
                            onClick={() => toggleSubtopic(sub.id)}
                            className="w-full p-3 text-left flex items-center justify-between gap-3 cursor-pointer bg-stone-50/70 hover:bg-stone-100/70 transition-all"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-5 h-5 rounded-lg bg-indigo-100 text-indigo-800 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <h4 className="text-xs font-bold text-stone-900 truncate">
                                {sub.title}
                              </h4>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] text-stone-400 font-mono">
                                {sub.formula ? 'fx' : ''} {sub.exampleSnippet ? '</>' : ''}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-stone-400" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-stone-400" />
                              )}
                            </div>
                          </button>

                          {/* Subtopic Collapsible Body */}
                          {isExpanded && (
                            <div className="p-3.5 space-y-3 border-t border-stone-100 text-xs">
                              {/* STEM Concept Breakdown */}
                              <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200/80">
                                <span className="font-bold text-emerald-900 text-[11px] block mb-0.5 flex items-center gap-1">
                                  <Atom className="w-3.5 h-3.5 text-emerald-700" />
                                  <span>STEM Concept Foundation:</span>
                                </span>
                                <p className="text-emerald-950 text-xs leading-relaxed">
                                  {sub.stemConcept}
                                </p>
                              </div>

                              {/* Real-World AI Application Breakdown */}
                              <div className="p-2.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80">
                                <span className="font-bold text-indigo-900 text-[11px] block mb-0.5 flex items-center gap-1">
                                  <Cpu className="w-3.5 h-3.5 text-indigo-700" />
                                  <span>Real-World AI Application:</span>
                                </span>
                                <p className="text-indigo-950 text-xs leading-relaxed">
                                  {sub.aiApplication}
                                </p>
                              </div>

                              {/* Subtopic Mathematical Formula */}
                              {sub.formula && (
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                    Mathematical Representation:
                                  </label>
                                  <div
                                    className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-center overflow-x-auto text-xs"
                                    dangerouslySetInnerHTML={{
                                      __html: renderLatexToHtml(sub.formula, true),
                                    }}
                                  />
                                </div>
                              )}

                              {/* Subtopic Production Code Snippet */}
                              {sub.exampleSnippet && (
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
                                      <Terminal className="w-3 h-3 text-indigo-600" />
                                      <span>Code Implementation:</span>
                                    </label>
                                    <button
                                      onClick={() => handleCopyCode(sub.exampleSnippet!)}
                                      className="text-[10px] text-stone-500 hover:text-stone-900 flex items-center gap-1 cursor-pointer"
                                    >
                                      {copiedCode ? (
                                        <>
                                          <Check className="w-2.5 h-2.5 text-emerald-600" />
                                          <span className="text-emerald-600 font-bold">Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-2.5 h-2.5" />
                                          <span>Copy</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <pre className="p-2.5 rounded-xl bg-stone-900 text-stone-100 text-[11px] font-mono overflow-x-auto leading-relaxed border border-stone-800">
                                    <code>{sub.exampleSnippet}</code>
                                  </pre>
                                </div>
                              )}

                              {/* Interactive AI Tutor Link for this subtopic */}
                              <button
                                onClick={() => onNavigate('chat')}
                                className="w-full py-1.5 px-3 rounded-lg bg-stone-100 hover:bg-indigo-50 hover:text-indigo-700 text-stone-700 font-medium text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-stone-200"
                              >
                                <Bot className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Ask Ustadh StackLync to Explain: "{sub.title}"</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 3: CONNECTED BRIDGES (INTERDEPENDENCY GRAPH LINKS)    */}
              {/* ========================================================= */}
              {nodePanelTab === 'bridges' && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between text-xs text-stone-500 pb-1">
                    <span>Direct Interdependency Couplings:</span>
                    <span className="font-mono font-bold text-indigo-600">{selectedNodeLinks.length} Connections</span>
                  </div>

                  <div className="space-y-2">
                    {selectedNodeLinks.map((link, idx) => {
                      const isSource = (typeof link.source === 'object' ? link.source.id : link.source) === selectedNode.id;
                      const counterpartId = isSource
                        ? (typeof link.target === 'object' ? link.target.id : link.target)
                        : (typeof link.source === 'object' ? link.source.id : link.source);
                      const counterpart = DEPENDENCY_NODES.find((n) => n.id === counterpartId);

                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-stone-50 hover:bg-indigo-50/50 border border-stone-200 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold font-mono uppercase text-indigo-600 bg-indigo-100/60 px-2 py-0.5 rounded-full">
                              {link.relationship}
                            </span>
                            <span className="text-xs font-mono text-amber-500 font-bold">
                              {'★'.repeat(link.strength)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => {
                                if (counterpart) {
                                  setSelectedNode(counterpart);
                                  setSelectedLink(null);
                                }
                              }}
                              className="font-bold text-stone-900 hover:text-indigo-600 flex items-center gap-1.5 cursor-pointer text-left text-xs"
                            >
                              <span>{counterpart?.icon}</span>
                              <span>{counterpart?.name}</span>
                              <ArrowUpRight className="w-3 h-3 text-stone-400" />
                            </button>
                            <button
                              onClick={() => setSelectedLink(link)}
                              className="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Inspect Bridge
                            </button>
                          </div>

                          <p className="text-[11px] text-stone-600 leading-relaxed">
                            {link.practicalExample}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => onNavigate('chat')}
                  className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <Bot className="w-4 h-4 text-emerald-400" />
                  <span>Ask Ustadh StackLync About {selectedNode.shortName}</span>
                </button>
              </div>
            </div>
          ) : (
            /* ========================================================= */
            /* EMPTY STATE: DISCIPLINARY DIRECTORY & RECOMMENDATIONS     */
            /* ========================================================= */
            <div className="py-8 px-2 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mx-auto shadow-inner">
                <Network className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900">
                  Select Any Node to View Full Curriculum Crosswalk
                </h4>
                <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                  Click on any Pakistani STEM foundation or applied AI node in the graph to inspect nested sub-topics, curriculum objectives, formulas, and real-world ML systems.
                </p>
              </div>

              {/* Flagship Recommended Pathways */}
              <div className="pt-2 text-left space-y-2">
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                  Recommended Core Pathways:
                </span>
                
                {[
                  {
                    id: 'stem-matrix-det',
                    title: 'Matrices & Determinants ⇄ Tensor Hardware',
                    desc: 'Class 9 Math Ch 1 → PyTorch GEMM & Nvidia Tensor Cores'
                  },
                  {
                    id: 'stem-vectors-dot',
                    title: 'Vectors & Dot Products ⇄ Transformer Attention',
                    desc: 'Class 11 Physics Ch 2 → Scaled Dot-Product & Vector RAG'
                  },
                  {
                    id: 'stem-differentiation-chain',
                    title: 'Calculus & Chain Rule ⇄ Autograd Backprop',
                    desc: 'Class 12 Math Ch 2 → Computational DAGs & Gradient Descent'
                  },
                  {
                    id: 'stem-probability-normal',
                    title: 'Probability & Gaussians ⇄ Diffusion & Softmax',
                    desc: 'Class 11 Math Ch 7 → Noise Schedulers & Token Sampling'
                  }
                ].map((item) => {
                  const node = DEPENDENCY_NODES.find((n) => n.id === item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (node) {
                          setSelectedNode(node);
                          setSelectedLink(null);
                        }
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-stone-50 hover:bg-indigo-50 border border-stone-200/80 hover:border-indigo-200 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-stone-900 group-hover:text-indigo-600">
                          {node?.icon} {item.title}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-indigo-600" />
                      </div>
                      <span className="text-[10px] text-stone-500 block mt-0.5">
                        {item.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
