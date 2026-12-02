import { vi, it, describe, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AssistanceSidebar, { AssistanceProps } from '.';
import { mockShell } from '../mocks/sidebarMocks';
import { assistanceTree } from '../navigation-tree/assistance';

vi.mock('@/context', () => ({
  useShell: () => {
    return mockShell.shell;
  },
}));

vi.mock('@/core/product-nav-reshuffle', () => ({
  default: () => ({
    closeNavigationSidebar: () => vi.fn(),
    setPopoverPosition: () => vi.fn(),
  }),
}));

const mockSetAIChatbotOpen = vi.fn();

vi.mock('@/core/container', () => ({
  default: () => ({
    setChatbotReduced: (bool: boolean) => vi.fn().mockResolvedValue(bool),
    setAIChatbotOpen: mockSetAIChatbotOpen,
    chatbotOpen: false,
  }),
}));

vi.mock('./ShortAssistanceLinkItem', () => ({
  ShortAssistanceLinkItem: () => (
    <div data-testid="short-assistance-link-item" />
  ),
}));
vi.mock('./AssistanceLinkItem', () => ({
  AssistanceLinkItem: () => <div data-testid="assistance-link-item" />,
}));

const mockUseDigitalAgentUrl = vi.fn();
vi.mock('@/hooks/useDigitalAgentUrl', () => ({
  useDigitalAgentUrl: () => mockUseDigitalAgentUrl(),
}));

vi.mock('@/container/common/urls-constants', () => ({
  useURL: () => ({
    get: vi.fn(),
  }),
}));

const props: AssistanceProps = {
  nodeTree: assistanceTree,
  isShort: false,
  selectedNode: null,
  isLoading: false,
};

const renderAssistanceSidebar = (props: AssistanceProps) => {
  return render(
    <AssistanceSidebar
      nodeTree={props.nodeTree}
      selectedNode={props.selectedNode}
      isShort={props.isShort}
      isLoading={props.isLoading}
    />,
  );
};

const id = 'assistance-sidebar';

const mockOpenLiveChat = () =>
  (mockShell.shell.getPlugin('ux') as { openLiveChat: () => void })
    .openLiveChat;

describe('AssistanceSidebar.component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseDigitalAgentUrl.mockReturnValue(undefined);
  });

  it('should render', () => {
    const { queryByTestId } = renderAssistanceSidebar(props);
    const assistanceSidebar = queryByTestId(id);
    expect(assistanceSidebar).not.toBeNull();
    expect(assistanceSidebar.children.length).toBe(
      assistanceTree.children.length,
    );
  });

  it('should only render assistance link item if short is false', () => {
    renderAssistanceSidebar(props);
    expect(screen.queryAllByTestId('assistance-link-item')).toHaveLength(
      assistanceTree.children.length,
    );
  });

  it('should only render assistance link item if short is true', () => {
    props.isShort = true;
    renderAssistanceSidebar(props);
    expect(
      screen.queryAllByTestId('short-assistance-link-popover-anchor'),
    ).not.toBeNull();
  });

  describe('Support tickets links', () => {
    const digitalAgentUrl = 'https://console.eu.ovhcloud.com/#/digital-agent';
    const cloneTree = () => ({
      ...assistanceTree,
      children: assistanceTree.children.map((node) => ({ ...node })),
    });
    const getUrl = (tree: typeof assistanceTree, id: string) =>
      tree.children.find((node) => node.id === id && node.url)?.url;

    it('should redirect tickets links to the Console v8 support page when available', () => {
      mockUseDigitalAgentUrl.mockReturnValue(digitalAgentUrl);
      const nodeTree = cloneTree();
      renderAssistanceSidebar({ ...props, isShort: false, nodeTree });
      expect(getUrl(nodeTree, 'tickets')).toBe(digitalAgentUrl);
      expect(getUrl(nodeTree, 'createTicket')).toBe(digitalAgentUrl);
    });

    it('should redirect AI assistant to the Console v8 support page instead of opening the chatbot when available', () => {
      mockUseDigitalAgentUrl.mockReturnValue(digitalAgentUrl);
      const nodeTree = cloneTree();
      renderAssistanceSidebar({ ...props, isShort: false, nodeTree });
      const aiChatbotNode = nodeTree.children.find(
        (node) => node.id === 'ai_chatbot',
      );
      expect(aiChatbotNode.url).toBe(digitalAgentUrl);
      expect(aiChatbotNode.isExternal).toBe(true);
      aiChatbotNode.onClick();
      expect(mockSetAIChatbotOpen).not.toHaveBeenCalled();
    });

    it('should open the AI chatbot when Console v8 is not available', () => {
      const nodeTree = cloneTree();
      renderAssistanceSidebar({ ...props, isShort: false, nodeTree });
      const aiChatbotNode = nodeTree.children.find(
        (node) => node.id === 'ai_chatbot',
      );
      expect(aiChatbotNode.url).toBeUndefined();
      aiChatbotNode.onClick();
      expect(mockSetAIChatbotOpen).toHaveBeenCalledWith(true);
    });

    it('should redirect livechat to the Console v8 support page instead of opening the livechat when available on EU', () => {
      mockUseDigitalAgentUrl.mockReturnValue(digitalAgentUrl);
      const nodeTree = cloneTree();
      renderAssistanceSidebar({ ...props, isShort: false, nodeTree });
      const livechatNode = nodeTree.children.find(
        (node) => node.id === 'livechat',
      );
      expect(livechatNode.url).toBe(digitalAgentUrl);
      expect(livechatNode.isExternal).toBe(true);
      livechatNode.onClick();
      expect(
        mockOpenLiveChat(),
      ).not.toHaveBeenCalled();
    });

    it('should open the livechat when Console v8 is not available', () => {
      const nodeTree = cloneTree();
      renderAssistanceSidebar({ ...props, isShort: false, nodeTree });
      const livechatNode = nodeTree.children.find(
        (node) => node.id === 'livechat',
      );
      expect(livechatNode.url).toBeUndefined();
      livechatNode.onClick();
      expect(mockOpenLiveChat()).toHaveBeenCalled();
    });

    it('should keep the legacy tickets links when Console v8 is not available', () => {
      const nodeTree = cloneTree();
      renderAssistanceSidebar({ ...props, isShort: false, nodeTree });
      expect(getUrl(nodeTree, 'tickets')).not.toBe(digitalAgentUrl);
      expect(getUrl(nodeTree, 'createTicket')).not.toBe(digitalAgentUrl);
    });
  });

  describe('AI Chatbot Integration', () => {
    it('should include AI chatbot entry in the tree', () => {
      const aiChatbotNode = assistanceTree.children.find(
        (node) => node.id === 'ai_chatbot',
      );
      expect(aiChatbotNode).toBeDefined();
      expect(aiChatbotNode?.features).toContain('ai-chatbot');
    });

    it('should have correct region restrictions for AI chatbot', () => {
      const aiChatbotNode = assistanceTree.children.find(
        (node) => node.id === 'ai_chatbot',
      );
      expect(aiChatbotNode?.region).toEqual(['EU', 'CA']);
    });

    it('should have correct translation key for AI chatbot', () => {
      const aiChatbotNode = assistanceTree.children.find(
        (node) => node.id === 'ai_chatbot',
      );
      expect(aiChatbotNode?.translation).toBe('sidebar_assistance_ai_chatbot');
    });
  });
});
