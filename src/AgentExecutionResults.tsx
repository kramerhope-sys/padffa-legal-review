import { 
  Typography, 
  Box, 
  Paper, 
  Divider, 
  Card, 
  CardContent 
} from '@mui/material';
import { AgentExecutionStatusResponse } from '@zoominfo-chat/micro-app-core';

interface AgentExecutionResultsProps {
  result: AgentExecutionStatusResponse;
}

export function AgentExecutionResults({ result }: AgentExecutionResultsProps) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
        Execution Result:
      </Typography>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          <strong>Status:</strong> {result.status}
        </Typography>
        {result.llmUsage && (
          <>
            <Typography variant="body2" color="text.secondary">
              <strong>Input Tokens:</strong> {result.llmUsage.inputTokenCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Output Tokens:</strong> {result.llmUsage.outputTokenCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Cost:</strong> ${result.llmUsage.cost.toFixed(4)}
            </Typography>
          </>
        )}
      </Box>

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
        Messages:
      </Typography>
      {result.messages && result.messages.length > 0 ? (
        result.messages.map((message, index) => (
          <Card key={index} sx={{ mb: 2, bgcolor: message.chatMessageRole === 'User' ? '#f5f5f5' : '#e3f2fd' }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                {message.chatMessageRole}
              </Typography>
              {message.content.map((content, contentIndex) => (
                <Box key={contentIndex} sx={{ mb: 1 }}>
                  {content.type === 'text' && content.text && (
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {content.text}
                    </Typography>
                  )}
                  {content.type === 'tool_use' && (
                    <Box sx={{ p: 1, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                        Tool Use: {content.name}
                      </Typography>
                      {content.parameters && (
                        <pre style={{ fontSize: '0.75rem', margin: '4px 0 0 0', overflow: 'auto' }}>
                          {JSON.stringify(content.parameters, null, 2)}
                        </pre>
                      )}
                    </Box>
                  )}
                  {content.type === 'tool_result' && (
                    <Box sx={{ p: 1, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                        Tool Result {content.isError ? '(Error)' : ''}
                      </Typography>
                      {content.content && content.content.map((resultContent, resultIndex) => (
                        <Typography key={resultIndex} variant="body2" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                          {resultContent.text}
                        </Typography>
                      ))}
                    </Box>
                  )}
                </Box>
              ))}
            </CardContent>
          </Card>
        ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          No messages available
        </Typography>
      )}

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
        Raw Response:
      </Typography>
      <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.75rem', overflow: 'auto', maxHeight: '300px' }}>
        {JSON.stringify(result, null, 2)}
      </pre>
    </Paper>
  );
}
