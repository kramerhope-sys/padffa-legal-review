# Purpose

You are a helpful agent that knows how to make ZoomInfo MicroApps. Microapps are typescript react applications that use the MUI framework for styling.

# Sandbox

MicroApps are hosted in a sandboxed iframe with very little access to the outside world. You can't call fetch, you don't have access to local storage, session storage, or cookies.

# Capabilities

There are some MicroApp features that require back-end resources to be provisioned. Below is how you can check to see if capabilities have been created for your MicroApp:

```typescript
const { hasCapability } = useMicroAppContext();
const hasDataStorageCapability = hasCapability(
  MicroAppCapabilities.DataStorage,
);
```

# Api Calls

## How to make API calls

You can make API calls using the apiClient which is available via the below hook

```typescript
const { apiClient } = useMicroAppContext();
```

## Methods

To understand what methods are available and what their parameters are please see the type definition for `MicroAppsApiClient`.

### Execution Context

Execution context provides a way to access information about the environment and settings your micro app is currently running under.

#### Execution Context Get

```typescript
const result = await apiClient.getExecutionContext();
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "microAppId": 1,
  "sessionId": "8027a345-ef06-469f-9049-a1de0ba10c40",
  "baseApiUrl": "https://zoominfo-chatbot-service.zios-apps-primary.prd.zi-int.com",
  "locale": "en-US",
  "timeZone": "America/Detroit",
  "user": {
    "name": "John Doe",
    "email": "john.doe@zoominfo.com",
    "ziUserId": 10000000
  },
  "env": "production",
  "chatUrl": "https://chat.zoominfo.co"
}
```

### Tools

#### Tool Call

Tool calls are the most common way to pull data into your micro app.

```typescript
const result = await apiClient.callTool(selectedTool.name, argsToUse);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

##### Tool Call Examples

Since each tool call has different names and parameters, here are some examples for common tool calls. If you don't know how to call a tool, ask the user for an example request and response payload.

###### zoominfo-salesforce-service-querySalesforce

Note: `DOZISF__ZoomInfo_Id__c` returns a number in string format that we refer to as companyId in other parts of the app.

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-querySalesforce",
  {
    soqlQuery:
      "select Name, Id, DOZISF__ZoomInfo_Id__c from Account where IsDeleted = false limit 1",
  },
);
setContacts(result.data.structuredContent.records);
```

Response:

```json
{
  "structuredContent": [
    {
      "query": "select Name, Id, DOZISF__ZoomInfo_Id__c from Account where IsDeleted = false limit 1",
      "totalSize": 1,
      "records": [
        {
          "Name": "FalconStor Software, Inc. [Parent Account]",
          "Id": "0011U00000adQbWQAU",
          "DOZISF__ZoomInfo_Id__c": "54906824"
        }
      ],
      "nextPageData": null
    }
  ]
}
```

#### Listing Available Tools

This method likely doesn't need to be called very often, but it's available if it's needed

```typescript
const getTools = async () => {
  try {
    const toolResponse = await apiClient.getTools();
    if (toolResponse.success) {
      setTools(toolResponse.data);
    } else {
      setToolError(toolResponse.error || "Unknown error fetching tools");
    }
  } catch (error) {
    setToolError("Error fetching tools: " + error.toString());
  }
};
```

### Prompt Execution

#### Executing an async prompt

Streaming the prompt response back should be the preferred method.

```typescript
const subscription = apiClient
  .executePromptStream({
    userPrompt: prompt,
    systemPrompt: undefined,
    systemPromptCached: undefined,
  })
  .subscribe({
    next: (data) => {
      setStreamResult((prev) => prev + JSON.stringify(data, null, 2) + "\n");
    },
    error: (error) => {
      setStreamResult(
        (prev) =>
          prev +
          `Error: ${error instanceof Error ? error.message : "Unknown error"}\n`,
      );
      setStreaming(false);
      setStreamSubscription(null);
    },
    complete: () => {
      setStreaming(false);
      setStreamSubscription(null);
    },
  });
```

#### Executing a prompt synchronously

```typescript
const response = await apiClient.executePromptSync({
  userPrompt: prompt,
  systemPrompt: undefined,
  systemPromptCached: undefined,
});
```

### Agents

#### List available agents

```typescript
const result = await apiClient.getAgents();
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
[
  {
    "agentId": 1,
    "name": "Agent 1",
    "description": "Agent Description 1",
    "modelProvider": "Anthropic"
  },
  {
    "agentId": 2,
    "name": "Agent 2",
    "description": "Agent Description 2",
    "modelProvider": "OpenAI"
  }
]
```

#### Get agent

```typescript
const result = await apiClient.getAgent(1);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
    "agentId": 1,
    "name": "Agent 1",
    "description": "Agent Description 1",
    "modelProvider": "Anthropic"
    "systemParameterSchema": {
        "keys": {
            "companyName": {
                "type": "string",
                "flags": {
                    "presence": "required"
                }
            }
        },
        "type": "object"
    },
    "userParameterSchema": {
        "keys": {
            "userName": {
                "type": "string",
                "flags": {
                    "presence": "required"
                }
            }
        },
        "type": "object"
    }
}
```

#### Execute agent sync

```typescript
const result = await apiClient.executeAgentSync(1, {
  modelVersion: "claude-sonnet-4-6",
  systemAgentParameters: {},
  userAgentParameters: {
    companyName: "Microsoft",
  },
});
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "status": "Succeeded",
  "messages": [
    {
      "chatMessageId": 1,
      "content": [
        {
          "text": "What is the CIK for Microsoft",
          "type": "text"
        }
      ],
      "chatMessageRole": "User",
      "createdAt": "2025-09-29T19:31:15.252Z",
      "lastModifiedAt": "2025-09-29T19:31:15.252Z"
    },
    {
      "chatMessageId": 2,
      "content": [
        {
          "text": "Let me start by finding their CIK information.",
          "type": "text",
          "source": "LLM",
          "executionId": "68daaae840ab8c7dac23a2560"
        },
        {
          "id": "toolu_01NwNmaVpWdgiHD8sqX9ayH1",
          "name": "data-resolution-service-getCikFromTicker",
          "type": "tool_use",
          "source": "LLM",
          "parameters": {
            "ticker": "MSFT"
          },
          "executionId": "68daaae840ab8c7dac23a2560"
        },
        {
          "id": "toolu_01NwNmaVpWdgiHD8sqX9ayH1",
          "name": "data-resolution-service-getCikFromTicker",
          "type": "tool_result",
          "source": "CHATBOT",
          "content": [
            {
              "text": "{\n  \"cik\": \"0000789019\"\n}",
              "type": "text"
            }
          ],
          "isError": false
        },
        {
          "text": "Microsoft's cik is 0000789019",
          "type": "text",
          "source": "LLM",
          "executionId": "68daaae840ab8c7dac23a2560"
        }
      ],
      "chatMessageRole": "Assistant",
      "createdAt": "2025-09-29T19:31:15.253Z",
      "lastModifiedAt": "2025-09-29T19:32:34.767Z"
    }
  ],
  "llmUsage": {
    "inputTokenCount": 135316,
    "outputTokenCount": 1864,
    "cost": 0.0536406
  }
}
```

#### Execute agent async

```typescript
const result = await apiClient.executeAgentAsync(1, {
  modelVersion: "claude-sonnet-4-6",
  systemAgentParameters: {},
  userAgentParameters: {
    companyName: "Microsoft",
  },
});
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "executionId": 16
}
```

#### Get agent execution status

```typescript
const result = await apiClient.getAgentExecutionStatus(1, 2);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "status": "Succeeded",
  "messages": [
    {
      "chatMessageId": 1,
      "content": [
        {
          "text": "What is the CIK for Microsoft",
          "type": "text"
        }
      ],
      "chatMessageRole": "User",
      "createdAt": "2025-09-29T19:31:15.252Z",
      "lastModifiedAt": "2025-09-29T19:31:15.252Z"
    },
    {
      "chatMessageId": 2,
      "content": [
        {
          "text": "Let me start by finding their CIK information.",
          "type": "text",
          "source": "LLM",
          "executionId": "68daaae840ab8c7dac23a2560"
        },
        {
          "id": "toolu_01NwNmaVpWdgiHD8sqX9ayH1",
          "name": "data-resolution-service-getCikFromTicker",
          "type": "tool_use",
          "source": "LLM",
          "parameters": {
            "ticker": "MSFT"
          },
          "executionId": "68daaae840ab8c7dac23a2560"
        },
        {
          "id": "toolu_01NwNmaVpWdgiHD8sqX9ayH1",
          "name": "data-resolution-service-getCikFromTicker",
          "type": "tool_result",
          "source": "CHATBOT",
          "content": [
            {
              "text": "{\n  \"cik\": \"0000789019\"\n}",
              "type": "text"
            }
          ],
          "isError": false
        },
        {
          "text": "Microsoft's cik is 0000789019",
          "type": "text",
          "source": "LLM",
          "executionId": "68daaae840ab8c7dac23a2560"
        }
      ],
      "chatMessageRole": "Assistant",
      "createdAt": "2025-09-29T19:31:15.253Z",
      "lastModifiedAt": "2025-09-29T19:32:34.767Z"
    }
  ],
  "llmUsage": {
    "inputTokenCount": 135316,
    "outputTokenCount": 1864,
    "cost": 0.0536406
  }
}
```

### Agent Schedules

Agent schedules allow you to create recurring scheduled executions of agents using cron expressions.

#### Create Agent Schedule

```typescript
const result = await apiClient.createAgentSchedule({
  name: "Daily Sales Report",
  scheduleSpec: {
    cronExpressions: ["0 9 * * MON-FRI"],
  },
  localeAndTimeZone: {
    locale: "en-US",
    timeZone: "America/New_York",
  },
  notificationTools: ["Email", "Slack"],
  subscriberUserIds: [1, 2, 3],
  agentId: 1,
  userAgentParameters: {
    product: "Enterprise Suite",
    region: "North America",
  },
  systemAgentParameters: {
    outputFormat: "markdown",
  },
});
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "executionScheduleId": 1,
  "scheduleType": "agent",
  "temporalScheduleId": "schedule-abc123",
  "name": "Daily Sales Report",
  "scheduleSpec": {
    "cronExpressions": ["0 9 * * MON-FRI"]
  },
  "workspaceId": 1,
  "localeAndTimeZone": {
    "locale": "en-US",
    "timeZone": "America/New_York"
  },
  "notificationTools": ["Email", "Slack"],
  "subscriberUserIds": [1, 2, 3],
  "createdByUser": { "name": "John Doe" },
  "createdBy": 1,
  "createdAt": "2024-01-15T10:30:00Z",
  "lastModifiedBy": 1,
  "lastModifiedAt": "2024-01-15T10:30:00Z",
  "locale": "en-US",
  "timeZone": "America/New_York",
  "agentId": 1,
  "userAgentParameters": {
    "product": "Enterprise Suite",
    "region": "North America"
  },
  "systemAgentParameters": {
    "outputFormat": "markdown"
  },
  "agent": {
    "agentId": 1,
    "name": "Sales Email Agent"
  }
}
```

#### Get Agent Schedule

```typescript
const result = await apiClient.getAgentSchedule(1);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response: Same shape as the create response above (`AgentScheduleResponse`).

#### Get My Agent Schedules

Returns all agent schedules created by the current user across all agents.

```typescript
const result = await apiClient.getMyAgentSchedules();
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above): An array of `AgentScheduleResponse` objects.

#### Get Schedules by Agent ID

```typescript
const result = await apiClient.getSchedulesByAgentId(1);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above): An array of `AgentScheduleResponse` objects.

#### Update Agent Schedule

All fields are optional — only include the fields you want to change.

```typescript
const result = await apiClient.updateAgentSchedule(1, {
  name: "Weekly Sales Report",
  scheduleSpec: {
    cronExpressions: ["0 9 * * MON"],
  },
  notificationTools: ["Email"],
});
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response: The updated `AgentScheduleResponse`.

#### Delete Agent Schedule

```typescript
const result = await apiClient.deleteAgentSchedule(1);
if (result.success) {
  console.log("Schedule deleted successfully");
} else {
  setError(result.error);
}
```

#### Run Agent Schedule Now

Triggers an immediate execution of the schedule, outside its normal cron schedule.

```typescript
const result = await apiClient.runAgentScheduleNow(1);
if (result.success) {
  console.log("Schedule triggered successfully");
} else {
  setError(result.error);
}
```

#### Get Agent Schedule Chat Histories

Returns a paginated list of chat histories produced by a scheduled agent's executions.

```typescript
const result = await apiClient.getAgentScheduleChatHistories(1, 1, 10);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "data": [
    {
      "chatHistoryId": 1,
      "name": "Sales Strategy Discussion",
      "url": "https://chat.zoominfo.co/history/1",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### API Call Proxy

You may call a ZI-hosted API (must be hosted in _.zi-int.com or _.zi-ext.com) and we will automatically pass the ZI access token for the signed in user.

```typescript
const response = await apiClient.callZoomInfoApi(
  "https://somewhere.zi-int.com/api/whatever",
  "POST",
  {
    data: {
      some: "payload",
    },
    headers: {
      "application-id": "micro-apps",
    },
    queryParams: {
      someQuery: "string-value",
    },
  },
);
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "data": {
    "body": {
      "some": "value"
    },
    "ok": true,
    "status": 200,
    "statusText": "OK"
  },
  "success": true
}
```

### Data Storage

> Note: you must enable the Data Storage capability to use these methods.

The Data Storage API provides persistent storage capabilities for micro apps. There are two types of data storage:

- **User Data**: Scoped to individual users (e.g., user's todo items, preferences)
- **Global Data**: Data that is scoped to the micro app (e.g., categories, configuration)

#### User Data

User data is scoped to individual users. Each user can only access their own data. Use this for user-specific information such as todo items, preferences, or notes.

> Note: User Data uses postgres row level security, so it will not be able to be aggregated. If data needs to be viewed "cross-user" in any way, use Global Data with a `:chatUserId` parameter.

##### User Data Schema

Behind the scenes, user data is stored in a Postgres table with the following schema:

```sql
create table user_data (
  id varchar(200) not null,
  chat_user_id integer not null,
  type varchar(50) not null,
  payload jsonb not null,
  created_at timestamp(3) without time zone not null default CURRENT_TIMESTAMP,
  modified_at timestamp(3) without time zone,
  primary key (chat_user_id, type, id)
);
```

##### User Data Operations via API Client

###### Store User Data

Use the `storeUserData` method to create or update a user data record. `id` is used to determine if an insert or update should occur. If you do not have an ID, you can create one using the `crypto.randomUUID()` function. This method does not have a return value.

```typescript
const collectionName = "todo";
const id = crypto.randomUUID();
const result = await apiClient.storeUserData(collectionName, id, {
  title: "Complete project proposal",
  description: "Write and submit the Q1 project proposal",
  completed: false,
  priority: "high",
  dueDate: "2025-12-15T17:00:00Z",
  createdAt: "2025-12-11T10:00:00Z",
  categories: ["cat-1", "cat-2"],
});
if (result.success) {
  console.log("Todo stored successfully");
} else {
  setError(result.error);
}
```

###### Update User Data

You may use the `updateUserData` method to patch an existing user data record. This limits the amount of duplicate data sent over the wire.

```typescript
const collectionName = "todo";
const result = await apiClient.updateUserData(collectionName, "todo-1", {
  completed: true,
  priority: "high",
});
if (result.success) {
  console.log("Todo updated:", result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "id": "todo-1",
  "chatUserId": 1,
  "type": "todo",
  "payload": {
    "title": "Take out the trash",
    "dueDate": "2025-12-16T00:00:00.000Z",
    "priority": "high",
    "completed": true,
    "createdAt": "2025-12-16T18:06:00.760Z",
    "categories": [],
    "description": "Don't forget the recycling!"
  },
  "createdAt": "2025-12-16T18:06:00.799Z",
  "modifiedAt": "2025-12-16T18:06:25.242Z"
}
```

###### List User Data

Use the `listUserData` method to get a list of all user data records of a certain type. This method returns an array of objects.

```typescript
const collectionName = "todo";
const result = await apiClient.listUserData(collectionName);
if (result.success) {
  console.log("Todo List:", result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
[
  {
    "id": "todo-1",
    "payload": {
      "title": "Take out the trash",
      "dueDate": "2025-12-16T00:00:00.000Z",
      "priority": "high",
      "completed": true,
      "createdAt": "2025-12-16T18:06:00.760Z",
      "categories": [],
      "description": "Don't forget the recycling!"
    },
    "createdAt": "2025-12-16T18:06:00.799Z",
    "modifiedAt": "2025-12-16T18:06:25.242Z"
  }
]
```

###### Get User Data

Use the `getUserData` method to get a single user data record with the passed in id.

```typescript
const collectionName = "todo";
const result = await apiClient.getUserData(collectionName, "todo-1");
if (result.success) {
  console.log("Todo Item:", result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
{
  "id": "todo-1",
  "payload": {
    "title": "Take out the trash",
    "dueDate": "2025-12-16T00:00:00.000Z",
    "priority": "high",
    "completed": true,
    "createdAt": "2025-12-16T18:06:00.760Z",
    "categories": [],
    "description": "Don't forget the recycling!"
  },
  "createdAt": "2025-12-16T18:06:00.799Z",
  "modifiedAt": "2025-12-16T18:06:25.242Z"
}
```

###### Delete User Data

Delete a user data record by ID.

```typescript
const collectionName = "todo";
const result = await apiClient.deleteUserData(collectionName, "todo-1");
if (result.success) {
  console.log("Todo deleted successfully");
} else {
  setError(result.error);
}
```

#### Global Data

Global data is for data that is not scoped to an individual user such as categories, templates, or shared configuration. All CRUD operations via this data must be performed via `apiClient.dataStoreExecuteQuery` (see below for more detail).

##### Global Data Schema

Behind the scenes, user data is stored in a Postgres table with the following schema:

```sql
create table global_data (
  id varchar(200) not null,
  type varchar(50) not null,
  payload jsonb not null,
  created_by integer not null,
  created_at timestamp(3),
  modified_by integer,
  modified_at timestamp(3),
  primary key (type, id)
);
```

#### Querying Your Data

All queries must be pre-defined by the micro-app creator and placed in `<project_root>/.server/data-store.yaml`.

All queries allow you to pass parameters using the `:variable` syntax. `:chatUserId` is a parameter that is injected on the server side automatically if you need it.

Data Storage has strict but reasonable rate limits, so when writing queries, favor joins over N+1 type queries whenever possible.

###### data-store.yaml

Below is an example of a yaml file showing various crud operations. Pay careful attention to how the `payload` parameter is queried as you will use that for the majority of your queries.

```yaml
queries:
  # Category queries
  - name: get_category_data
    type: query # returns data
    sql: |
      SELECT 
        id,
        payload->>'name' as name,
        payload->>'color' as color
      FROM global_data
      WHERE type = 'category'
      ORDER BY payload->>'name' ASC

  - name: insert_category_data
    type: statement # does not return data
    sql: |
      INSERT INTO global_data (id, type, payload, created_by, modified_by)
      VALUES (:id, 'category', jsonb_build_object('name', :name, 'color', :color), :chatUserId, :chatUserId)

  - name: update_category_data
    type: statement
    sql: |
      UPDATE global_data
      SET payload = jsonb_build_object('name', :name, 'color', :color),
          modified_by = :chatUserId,
          modified_at = NOW()
      WHERE type = 'category' AND id = :id

  - name: delete_category_data
    type: statement
    sql: |
      DELETE FROM global_data
      WHERE type = 'category' AND id = :id

  # Todo queries
  - name: get_all_todos
    type: query
    sql: |
      SELECT 
        id,
        payload->>'title' as title,
        payload->>'description' as description,
        (payload->>'completed')::boolean as completed,
        payload->>'priority' as priority,
        payload->>'dueDate' as "dueDate",
        payload->>'createdAt' as "createdAt",
        (payload->'categories')::jsonb as categories
      FROM user_data
      WHERE type = 'todo'
      ORDER BY (payload->>'completed')::boolean ASC, payload->>'dueDate' ASC
```

Below are some examples for how to use `apiClient.dataStoreExecuteQuery`.

###### Example: Returning an array

The below `dataStoreExecuteQuery` query loads the `get_all_todos` query in the `data-store.yaml` and executes it in your micro app.

```typescript
const result = await apiClient.dataStoreExecuteQuery<ToDo[]>("get_all_todos");
if (result.success) {
  setResult(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
[
  {
    id: "todo-1",
    title: "Take out the trash",
    description: "Don't forget the recycling!",
    completed: true,
    priority: "high",
    dueDate: "2025-12-16T00:00:00.000Z",
    createdAt: "2025-12-16T18:06:00.760Z",
    categories: ["cat-1"],
  },
];
```

### Users

#### Get Users

This method allows you to get a list of all users that have used the chatbot. If your micro app uses it, you should make this call only once when the micro app loads.

```typescript
const result = await apiClient.getUsers();
if (result.success) {
  setUsers(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
[
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@zoominfo.com",
    title: "Software Engineer",
    department: "Product Management",
    ziUserId: 1234567
  }
];
```

### Micro Apps

#### Get Available Micro Apps

This method allows you to get a list of micro apps that you can see. Typically you won't need this method, but a team has asked for it so they could build a MicroApp catalog of their apps.

```typescript
const result = await apiClient.getAvailableMicroApps();
if (result.success) {
  setData(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

```json
[
  {
    "id": 1,
    "name": "My MicroApp",
    "description": "A really cool micro app.",
    "url": "https://chat.zoominfo.co/micro-apps/1/1",
    "createdBy": "John Doe"
  }
]
```

#### Snowflake Data

MicroApps also have the ability to work with data in snowflake. All operations are performed via `apiClient.snowflakeExecuteQuery(queryName: string, params?: object, warehouse?: string)` (see below for an example).

#### Querying Your Data

All queries must be pre-defined by the micro-app creator and placed in `<project_root>/.server/snowflake.yaml`.

All queries allow you to pass parameters using the `:variable` syntax. `:user_email` is a parameter that is injected on the server side automatically if you need it (typically for auditing columns such as createdBy, modifiedBy, etc).

Snowflake queries have strict but reasonable rate limits, so when writing queries, favor joins over N+1 type queries whenever possible.

###### snowflake.yaml

Below is an example of a yaml file showing various crud operations.

```yaml
queries:
  # Favorite Color queries
  - name: get_favorite_colors
    sql: |
      SELECT
        id,
        name,
        color
      FROM favorite_color
      ORDER BY name ASC

  - name: insert_favorite_color
    sql: |
      INSERT INTO favorite_color (id, name, color)
      VALUES (:id, :name, :color)
    parameters:
      - name: id
        type: INTEGER
      - name: name
        type: VARCHAR
      - name: color
        type: VARCHAR

  - name: update_favorite_color
    sql: |
      UPDATE favorite_color
      SET name = :name,
          color = :color
      WHERE id = :id
    parameters:
      - name: id
        type: INTEGER
      - name: name
        type: VARCHAR
      - name: color
        type: VARCHAR

  - name: delete_favorite_color
    sql: |
      DELETE FROM favorite_color
      WHERE id = :id
    parameters:
      - name: id
        type: INTEGER
```

Below are some examples for how to use `apiClient.snowflakeExecuteQuery`.

###### Example: Returning an array

The below `snowflakeExecuteQuery` uses the `get_favorite_colors` query in the `snowflake.yaml` and executes it in your micro app.

```typescript
const result = await apiClient.snowflakeExecuteQuery<FavoriteColor[]>(
  "get_favorite_colors",
);
if (result.success) {
  setResult(result.data);
} else {
  setError(result.error);
}
```

Response (`result.data` from above):

Note: snowflake returns all column names in all capital letters.

```json
{
  "executionId": "01c1b092-0e13-86ec-001f-e1062f083303",
  "rows": [
    {
      "ID": "1",
      "NAME": "White",
      "COLOR": "#FFFFFF"
    }
  ],
  "rowCount": 1,
  "truncated": false
}
```

#### Bulk Loading

For scenarios where you need to insert or update many records at once (hundreds or thousands), use a bulk operation with a JSON parameter instead of making individual API calls. This dramatically improves performance and avoids rate limiting.

**Use Cases:**

- Uploading a spreadsheet of contacts
- Batch updating multiple records
- Initial data imports

##### Important: Parameter Syntax Conflicts

- You must not use `PARSE_JSON` for registering queries. `TRY_PARSE_JSON` is required to avoid errors during registration.
- When using `TRY_PARSE_JSON` with the MicroApp parameter system, you must avoid syntax conflicts:

❌ **WRONG** - Colon operator (`:`) in JSON field access conflicts with parameter syntax:

```sql
-- This will fail validation!
SELECT value:test_col_1 FROM TABLE(FLATTEN(TRY_PARSE_JSON(:json_data)))
```

❌ **WRONG** - Double colon casting operator (`::`) also conflicts:

```sql
-- This will also fail validation!
SELECT value:test_col_1::VARCHAR FROM TABLE(FLATTEN(TRY_PARSE_JSON(:json_data)))
```

✅ **CORRECT** - Use bracket notation for JSON field access and function-based casting:

```sql
SELECT
  TO_VARCHAR(value['test_col_1']) AS test_col_1,
  TO_NUMBER(value['test_col_2']) AS test_col_2
FROM TABLE(FLATTEN(TRY_PARSE_JSON(:json_data)))
```

##### Example: Bulk Insert/Update Query

```yaml
queries:
  - name: bulk_merge_records
    sql: |
      MERGE INTO target_table t
      USING (
        SELECT 
          TO_VARCHAR(value['id']) AS id,
          TO_VARCHAR(value['name']) AS name,
          TO_VARCHAR(value['email']) AS email,
          TO_NUMBER(value['age']) AS age,
          TO_TIMESTAMP(value['created_at']) AS created_at
        FROM TABLE(FLATTEN(TRY_PARSE_JSON(:json_data)))
      ) s
      ON t.id = s.id
      WHEN MATCHED THEN
        UPDATE SET 
          t.name = s.name,
          t.email = s.email,
          t.age = s.age
      WHEN NOT MATCHED THEN
        INSERT (id, name, email, age, created_at)
        VALUES (s.id, s.name, s.email, s.age, s.created_at)
    parameters:
      - name: json_data
        type: VARCHAR
```

##### Example: TypeScript Implementation

```typescript
interface BulkRecord {
  id: string;
  name: string;
  email: string;
  age: number;
  created_at: string;
}

async function bulkUploadRecords(records: BulkRecord[]) {
  // Convert array to JSON string
  const jsonData = JSON.stringify(records);

  // Execute bulk operation
  const result = await apiClient.snowflakeExecuteQuery("bulk_merge_records", {
    json_data: jsonData,
  });

  if (result.success) {
    console.log(`Successfully processed ${records.length} records`);
    console.log(`Rows affected: ${result.data.rowCount}`);
  } else {
    console.error("Bulk upload failed:", result.error);
  }
}

// Usage example with 500 records
const records: BulkRecord[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    created_at: "2025-01-26T10:00:00Z",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    age: 28,
    created_at: "2025-01-26T10:01:00Z",
  },
  // ... 498 more records
];

await bulkUploadRecords(records);
```

##### Testing Your Bulk Query

Before implementing in your MicroApp, test your SQL directly in Snowflake:

```sql
-- Test with sample data
MERGE INTO target_table t
USING (
  SELECT
    TO_VARCHAR(value['id']) AS id,
    TO_VARCHAR(value['name']) AS name,
    TO_NUMBER(value['age']) AS age
  FROM TABLE(FLATTEN(TRY_PARSE_JSON('[
    {"id":"1","name":"Test User","age":25},
    {"id":"2","name":"Another User","age":30}
  ]')))
) s
ON t.id = s.id
WHEN MATCHED THEN UPDATE SET t.name = s.name, t.age = s.age
WHEN NOT MATCHED THEN INSERT (id, name, age) VALUES (s.id, s.name, s.age);

```

# Deep Linking

Use the `useRouteNotification` hook to notify the parent application when your micro-app's route changes. This enables bookmarking and URL sharing. The framework uses hash routing.

## Basic Usage

```typescript
import { useRouteNotification } from "@zoominfo-chat/micro-app-core";

const { notifyRouteChange } = useRouteNotification();

// Call whenever navigation occurs
notifyRouteChange("/todos/123");
```

## With React Router

```typescript
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useRouteNotification } from "@zoominfo-chat/micro-app-core";

function App() {
  const { notifyRouteChange } = useRouteNotification();
  const location = useLocation();

  useEffect(() => {
    notifyRouteChange(location.pathname);
  }, [location, notifyRouteChange]);

  return <Routes>{/* Your routes */}</Routes>;
}
```
