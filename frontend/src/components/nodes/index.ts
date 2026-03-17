import type { NodeTypes } from '@xyflow/react';
import { ChatInputNode } from './ChatInputNode';
import { TextInputNode } from './TextInputNode';
import { ChatOutputNode } from './ChatOutputNode';
import { TextOutputNode } from './TextOutputNode';
import { PromptNode } from './PromptNode';
import { AgentNode } from './AgentNode';

export const nodeTypes: NodeTypes = {
  chat_input: ChatInputNode,
  text_input: TextInputNode,
  chat_output: ChatOutputNode,
  text_output: TextOutputNode,
  prompt: PromptNode,
  agent: AgentNode,
};

export {
  ChatInputNode,
  TextInputNode,
  ChatOutputNode,
  TextOutputNode,
  PromptNode,
  AgentNode,
};
