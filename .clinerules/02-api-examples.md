# API Tool Usage Examples

> **Note**: All examples assume you have access to `apiClient` via the `useMicroAppContext` hook:
> ```typescript
> const { apiClient } = useMicroAppContext();
> ```


## Data Resolution Service

###### data-resolution-service-askQuestionFromWebPage

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-askQuestionFromWebPage",
  {
    url: "https://example.com/product-announcement",
    question: "What are the key features mentioned in this announcement?",
  }
);
```

###### data-resolution-service-getAccountAiCompanies

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getAccountAiCompanies",
  {
    pageSize: 10,
  }
);
```

###### data-resolution-service-getAccountAiCompanyById

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getAccountAiCompanyById",
  {
    companyId: 12345,
  }
);
```

###### data-resolution-service-getCikFromTicker

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCikFromTicker",
  {
    ticker: "AAPL",
  }
);
```

###### data-resolution-service-getCompanyAccountBrief

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyAccountBrief",
  {
    companyId: "12345",
  }
);
```

###### data-resolution-service-getCompanyCrmObjectsOfType

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyCrmObjectsOfType",
  {
    companyName: "Microsoft",
    crmObjectType: "opportunity",
    pageSize: 15,
  }
);
```

###### data-resolution-service-getCompanyEngagements

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyEngagements",
  {
    companyName: "Adobe",
    fromDate: "2024-01-01T00:00:00Z",
    toDate: "2024-12-31T23:59:59Z",
    pageSize: 5,
    engagementType: "email",
  }
);
```

###### data-resolution-service-getCompanyExpertInterviews

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyExpertInterviews",
  {
    companyId: "67890",
    pageSize: 3,
  }
);
```

###### data-resolution-service-getCompanyFilings

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyFilings",
  {
    companyName: "Tesla",
    filingType: "10K",
    pageSize: 2,
  }
);
```

###### data-resolution-service-getCompanyInsights

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyInsights",
  {
    companyName: "Salesforce",
  }
);
```

###### data-resolution-service-getCompanyPodcasts

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanyPodcasts",
  {
    companyId: "54321",
    pageSize: 8,
  }
);
```

###### data-resolution-service-getCompanySection

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanySection",
  {
    companyName: "HubSpot",
    sectionName: "PainPointsAndUseCases",
  }
);
```

###### data-resolution-service-getCompanySections

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanySections",
  {
    companyId: "98765",
  }
);
```

###### data-resolution-service-getCompanySummary

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getCompanySummary",
  {
    companyName: "ZoomInfo",
  }
);
```

###### data-resolution-service-getEdgarCompanySubmissions

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getEdgarCompanySubmissions",
  {
    ticker: "MSFT",
  }
);
```

###### data-resolution-service-getEdgarFiling

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getEdgarFiling",
  {
    ticker: "GOOGL",
    accession: "0001652044-24-000004",
    primaryDocument: "goog-20231231.xml",
  }
);
```

###### data-resolution-service-getEdgarFilingsByType

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getEdgarFilingsByType",
  {
    ticker: "NVDA",
    numFilings: 3,
    formTypes: ["10-Q", "8-K"],
    format: "markdown",
  }
);
```

###### data-resolution-service-getOfferings

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getOfferings",
  {
    includeAiGenerated: true,
  }
);
```

###### data-resolution-service-getPersonBrief

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getPersonBrief",
  {
    personId: 123456,
  }
);
```

###### data-resolution-service-getTenantBrief

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getTenantBrief",
  {}
);
```

###### data-resolution-service-getWebPageContentInMarkdown

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-getWebPageContentInMarkdown",
  {
    url: "https://www.company.com/blog/latest-updates",
  }
);
```

###### data-resolution-service-searchAccountAiCompanies

```typescript
const result = await apiClient.callTool(
  "data-resolution-service-searchAccountAiCompanies",
  {
    query: "technology software",
    pageSize: 50,
  }
);
```

## Atlassian

###### atlassian-confluence_get_page

```typescript
const result = await apiClient.callTool("atlassian-confluence_get_page", {
  page_id: "123456789",
  include_metadata: true,
  convert_to_markdown: true,
});
```

###### atlassian-confluence_search

```typescript
const result = await apiClient.callTool("atlassian-confluence_search", {
  query: "project documentation",
  limit: 15,
  spaces_filter: "DEV,TEAM",
});
```

###### atlassian-jira_create_issue

```typescript
const result = await apiClient.callTool("atlassian-jira_create_issue", {
  project_key: "PROJ",
  summary: "Fix login authentication bug",
  issue_type: "Bug",
  assignee: "john.doe@company.com",
  description:
    "Users are experiencing authentication failures during login process",
  components: "Frontend,Authentication",
});
```

###### atlassian-jira_get_issue

```typescript
const result = await apiClient.callTool("atlassian-jira_get_issue", {
  issue_key: "PROJ-123",
  fields: "summary,status,assignee,priority,description",
  comment_limit: 5,
});
```

###### atlassian-jira_search

```typescript
const result = await apiClient.callTool("atlassian-jira_search", {
  jql: "assignee = currentUser() AND status = 'In Progress'",
  fields: "summary,status,priority,assignee",
  limit: 20,
});
```

###### atlassian-jira_update_issue

```typescript
const result = await apiClient.callTool("atlassian-jira_update_issue", {
  issue_key: "PROJ-456",
  fields: {
    assignee: "jane.smith@company.com",
    summary: "Updated: Fix authentication bug with additional security checks",
  },
});
```

## Business Intelligence

###### business-intelligence-get_explore_details

```typescript
const result = await apiClient.callTool(
  "business-intelligence-get_explore_details",
  {
    input: {
      exploreName: "marketing_campaigns",
      projectUuid: "b5a4429c-a37d-45fd-bdc6-734f38d8f927",
    },
  }
);
```

###### business-intelligence-get_metrics_and_explores

```typescript
const result = await apiClient.callTool(
  "business-intelligence-get_metrics_and_explores",
  {
    input: {
      projectUuid: "acdfc4d8-e890-4dbc-b424-76caa991e31b",
    },
  }
);
```

###### business-intelligence-list_projects

```typescript
const result = await apiClient.callTool("business-intelligence-list_projects", {
  input: {},
});
```

###### business-intelligence-run_sql_query

```typescript
const result = await apiClient.callTool("business-intelligence-run_sql_query", {
  input: {
    projectUuid: "b5a4429c-a37d-45fd-bdc6-734f38d8f927",
    sql: "SELECT campaign_name, total_leads, conversion_rate FROM marketing_campaigns WHERE created_date >= '2024-01-01' ORDER BY total_leads DESC LIMIT 10",
  },
});
```

## Content Generation

###### elevenlabs-generateFeatureWalkthroughFromChorus

```typescript
const result = await apiClient.callTool(
  "elevenlabs-generateFeatureWalkthroughFromChorus",
  {
    callId: "abc123def456ghi789jkl012mno345pqr",
  }
);
```

###### elevenlabs-generatePodcast

```typescript
const result = await apiClient.callTool("elevenlabs-generatePodcast", {
  content: "Discussion about quarterly sales performance and market trends",
  style: "conversational",
  duration: 8,
});
```

## Crayon

###### crayon-queryCrayon

```typescript
const result = await apiClient.callTool("crayon-queryCrayon", {
  question:
    "How does ZoomInfo's pricing compare to 6sense and what are the key differentiators?",
});
```

## DBT

###### dbt-get_model_details

```typescript
const result = await apiClient.callTool("dbt-get_model_details", {
  input: {
    model_name: "customer_analytics",
  },
});
```

###### dbt-run_sql_query

```typescript
const result = await apiClient.callTool("dbt-run_sql_query", {
  input: {
    sql: "SELECT customer_id, total_revenue, last_purchase_date FROM prod.analytics.customer_summary WHERE total_revenue > 10000 LIMIT 100",
  },
});
```

###### dbt-search_models

```typescript
const result = await apiClient.callTool("dbt-search_models", {
  input: {
    domain: "ede-dbt-mde",
  },
});
```

## Docket

###### docket-queryDocket

```typescript
const result = await apiClient.callTool("docket-queryDocket", {
  question:
    "What are the main competitive advantages of ZoomInfo Copilot over Gong?",
  trace_id: "trace_12345",
});
```

## IE Automation

###### ie-automation-env0_find_environments

```typescript
const result = await apiClient.callTool(
  "ie-automation-env0_find_environments",
  {
    nameToken: "prod-api",
  }
);
```

###### ie-automation-env0_list_projects

```typescript
const result = await apiClient.callTool("ie-automation-env0_list_projects", {});
```

###### ie-automation-git_file_content

```typescript
const result = await apiClient.callTool("ie-automation-git_file_content", {
  file_url:
    "https://git.zoominfo.com/Terraform/tf-kubernetes-argocd-app-factory-module/blob/master/CHANGELOG.md",
});
```

###### ie-automation-hyperion_list_application_platforms

```typescript
const result = await apiClient.callTool(
  "ie-automation-hyperion_list_application_platforms",
  {}
);
```

###### ie-automation-hyperion_list_applications

```typescript
const result = await apiClient.callTool(
  "ie-automation-hyperion_list_applications",
  {}
);
```

###### ie-automation-hyperion_lookup_terraform_repo

```typescript
const result = await apiClient.callTool(
  "ie-automation-hyperion_lookup_terraform_repo",
  {
    repoURL: "https://git.zoominfo.com/MyTeam/my-service-repo",
  }
);
```

###### ie-automation-list_workspace_templates

```typescript
const result = await apiClient.callTool(
  "ie-automation-list_workspace_templates",
  {}
);
```

###### ie-automation-tasker_check_workflow_status

```typescript
const result = await apiClient.callTool(
  "ie-automation-tasker_check_workflow_status",
  {
    workflow_id: "workflow_abc123",
  }
);
```

###### ie-automation-tasker_create_env0_environment

```typescript
const result = await apiClient.callTool(
  "ie-automation-tasker_create_env0_environment",
  {
    name: "my-new-service",
    template_id: "template_123",
    author: {
      name: "John Doe",
      email: "john.doe@company.com",
    },
    project_identifiers: ["gateway", "ie"],
    variables: [
      {
        key: "environment",
        value: "production",
        type: "terraform",
      },
    ],
    workspace_cfgs: {
      enabled: true,
      project_identifiers: ["gateway"],
    },
  }
);
```

###### ie-automation-tasker_validate_env0_environment

```typescript
const result = await apiClient.callTool(
  "ie-automation-tasker_validate_env0_environment",
  {
    name: "test-validation",
    template_id: "template_456",
    author: {
      name: "Jane Smith",
      email: "jane.smith@company.com",
    },
    project_identifiers: ["security"],
    workspace_cfgs: {
      enabled: true,
    },
  }
);
```

###### ie-automation-terraform_list_modules

```typescript
const result = await apiClient.callTool(
  "ie-automation-terraform_list_modules",
  {
    providerName: "aws",
  }
);
```

###### ie-automation-terraform_module_generation

```typescript
const result = await apiClient.callTool(
  "ie-automation-terraform_module_generation",
  {
    moduleName: "aws-vpc-foundations",
  }
);
```

###### ie-automation-terraform_module_upgrade

```typescript
const result = await apiClient.callTool(
  "ie-automation-terraform_module_upgrade",
  {}
);
```

###### ie-automation-terraform_opa_compliance

```typescript
const result = await apiClient.callTool(
  "ie-automation-terraform_opa_compliance",
  {}
);
```

## Meeting Intelligence

###### meeting-intelligence-add_slide

```typescript
const result = await apiClient.callTool("meeting-intelligence-add_slide", {
  presentation_id: "1ABC234DEF567GHI890JKL",
  layout: "BLANK",
});
```

###### meeting-intelligence-copy_template

```typescript
const result = await apiClient.callTool("meeting-intelligence-copy_template", {
  presentation_id: "1ABC234DEF567GHI890JKL",
  slide_id: "slide_123",
});
```

###### meeting-intelligence-create_presentation

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-create_presentation",
  {
    title: "Q1 2025 Sales Review",
  }
);
```

###### meeting-intelligence-create_presentation_from_brand_deck

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-create_presentation_from_brand_deck",
  {
    presentation_name: "Client Proposal - September 2025",
  }
);
```

###### meeting-intelligence-deep-research

```typescript
const result = await apiClient.callTool("meeting-intelligence-deep-research", {
  query:
    "Which enterprise customers in healthcare have increased engagement recently?",
  debug: false,
});
```

###### meeting-intelligence-deletes_slide

```typescript
const result = await apiClient.callTool("meeting-intelligence-deletes_slide", {
  presentation_id: "1ABC234DEF567GHI890JKL",
  slide_ids: ["slide_001", "slide_002", "slide_003"],
});
```

###### meeting-intelligence-duplicate_slide

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-duplicate_slide",
  {
    presentation_id: "1ABC234DEF567GHI890JKL",
    slide_id: "slide_template_01",
  }
);
```

###### meeting-intelligence-edit_slides

```typescript
const result = await apiClient.callTool("meeting-intelligence-edit_slides", {
  presentation_id: "1ABC234DEF567GHI890JKL",
  operations: [
    {
      operation_type: "add_text_box",
      slide_id: "slide_123",
      text: "Welcome to our quarterly review",
      position: { x: 100, y: 50, unit: "pt" },
      size: { width: 400, height: 100, unit: "pt" },
    },
  ],
});
```

###### meeting-intelligence-edit_template

```typescript
const result = await apiClient.callTool("meeting-intelligence-edit_template", {
  presentation_id: "1ABC234DEF567GHI890JKL",
  slide_id: "template_slide_01",
  operations: [
    {
      operation_type: "update_text",
      slide_id: "template_slide_01",
      object_id: "textbox_main",
      text: "Our solution delivers 40% faster results while reducing costs by 25%",
    },
  ],
});
```

###### meeting-intelligence-embed-search-chorus

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-embed-search-chorus",
  {
    query: "pricing discussions",
    account_name: "Adobe",
    min_date: "2024-08-01",
    participant_names: ["John Smith"],
    customer_facing: true,
    top_k: 10,
  }
);
```

###### meeting-intelligence-fetch-engagement-data

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-fetch-engagement-data",
  {
    call_id: "call_abc123def456",
  }
);
```

###### meeting-intelligence-get_presentation_content

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-get_presentation_content",
  {
    presentation_id: "1ABC234DEF567GHI890JKL",
  }
);
```

###### meeting-intelligence-get_presentation_details

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-get_presentation_details",
  {
    presentation_id: "1ABC234DEF567GHI890JKL",
  }
);
```

###### meeting-intelligence-get_slide_details

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-get_slide_details",
  {
    presentation_id: "1ABC234DEF567GHI890JKL",
    slide_id: "slide_456",
  }
);
```

###### meeting-intelligence-get_slides_snapshots

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-get_slides_snapshots",
  {
    presentation_id: "1ABC234DEF567GHI890JKL",
    slide_ids: ["slide_001", "slide_002", "slide_003"],
  }
);
```

###### meeting-intelligence-get_zoominfo_templates

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-get_zoominfo_templates",
  {}
);
```

###### meeting-intelligence-update_slide_order

```typescript
const result = await apiClient.callTool(
  "meeting-intelligence-update_slide_order",
  {
    presentation_id: "1ABC234DEF567GHI890JKL",
    new_order: {
      slide_003: 0,
      slide_001: 1,
      slide_002: 2,
    },
  }
);
```

## Outreach

###### outreach-addProspectToSequence

```typescript
const result = await apiClient.callTool("outreach-addProspectToSequence", {
  prospectEmail: "prospect@company.com",
  prospectFirstName: "John",
  prospectLastName: "Doe",
  senderEmail: "sales.rep@zoominfo.com",
  sequenceName: "AI Dynamic 3 Email Sequence",
  subject1: "Helping [Company] scale revenue operations",
  body1:
    "<p>Hi John,<br><br>I noticed [Company] recently expanded their sales team. We've helped similar companies increase qualified leads by 40% using our revenue intelligence platform.<br><br>Worth a quick conversation?<br><br>Best,<br>Sales Rep</p>",
  subject2: "Re: Revenue intelligence for [Company]",
  body2:
    "<p>Hi John,<br><br>Following up on my previous email about revenue intelligence solutions. I'd love to show you how we've helped companies like yours streamline their sales process.<br><br>Are you available for a brief 15-minute call this week?<br><br>Thanks,<br>Sales Rep</p>",
  subject3: "Last follow-up: Quick question about [Company]'s sales goals",
  body3:
    "<p>Hi John,<br><br>I'll keep this brief - just wanted to check if improving lead quality and sales efficiency is still a priority for [Company].<br><br>If not, no worries. If yes, I'd love to share some relevant insights.<br><br>Best regards,<br>Sales Rep</p>",
});
```

## Slack

###### slack-addMessageToConversation

```typescript
const result = await apiClient.callTool("slack-addMessageToConversation", {
  destinationChannelOrUser: "#general",
  payload:
    "# Team Update\n\nQuarterly review meeting scheduled for next Tuesday at 2 PM.",
  contentType: "text/markdown",
});
```

###### slack-getConversationHistory

```typescript
const result = await apiClient.callTool("slack-getConversationHistory", {
  channelId: "#engineering",
  limit: "7d",
});
```

###### slack-getConversationReplies

```typescript
const result = await apiClient.callTool("slack-getConversationReplies", {
  channelId: "C1234567890",
  threadTimestamp: "1234567890.123456",
  limit: "50",
});
```

###### slack-searchMessagesInConversations

```typescript
const result = await apiClient.callTool("slack-searchMessagesInConversations", {
  searchQuery: "project deadline",
  filterInChannel: "#product-team",
  filterDateAfter: "2024-08-01",
  limit: 30,
});
```

## ZI API Documentation

###### zi-api-execute-request

```typescript
const result = await apiClient.callTool("zi-api-execute-request", {
  harRequest: {
    method: "GET",
    url: "https://api.zoominfo.com/lookup/contact",
    headers: [
      { name: "Authorization", value: "Bearer token_here" },
      { name: "Content-Type", value: "application/json" },
    ],
    queryString: [{ name: "email", value: "john.doe@company.com" }],
  },
  title: "Contact Lookup API",
});
```

###### zi-api-get-code-snippet

```typescript
const result = await apiClient.callTool("zi-api-get-code-snippet", {
  path: "/search/contact",
  method: "POST",
  codingLanguage: "python",
  title: "Contact Search API",
});
```

###### zi-api-get-endpoint

```typescript
const result = await apiClient.callTool("zi-api-get-endpoint", {
  path: "/lookup/company",
  method: "GET",
  title: "Company Lookup API",
});
```

###### zi-api-get-request-body

```typescript
const result = await apiClient.callTool("zi-api-get-request-body", {
  path: "/search/contact",
  method: "POST",
  title: "Contact Search API",
});
```

###### zi-api-get-response-schema

```typescript
const result = await apiClient.callTool("zi-api-get-response-schema", {
  path: "/lookup/contact",
  method: "GET",
  statusCode: "200",
  title: "Contact Lookup API",
});
```

###### zi-api-list-endpoints

```typescript
const result = await apiClient.callTool("zi-api-list-endpoints", {
  title: "ZoomInfo API v2",
});
```

###### zi-api-list-specs

```typescript
const result = await apiClient.callTool("zi-api-list-specs", {});
```

###### zi-api-search-specs

```typescript
const result = await apiClient.callTool("zi-api-search-specs", {
  pattern: "contact search",
});
```

## ZoomInfo Salesforce

###### zoominfo-salesforce-service-executeSalesforceReport

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-executeSalesforceReport",
  {
    reportId: "00O123456789ABC",
    format: "csv",
  }
);
```

###### zoominfo-salesforce-service-getAvailableSalesforceEntities

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-getAvailableSalesforceEntities",
  {}
);
```

###### zoominfo-salesforce-service-getCurrentSalesforceUser

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-getCurrentSalesforceUser",
  {}
);
```

###### zoominfo-salesforce-service-getSalesforceEntitySchema

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-getSalesforceEntitySchema",
  {
    entityName: "Account",
  }
);
```

###### zoominfo-salesforce-service-getSalesforceReportMetadata

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-getSalesforceReportMetadata",
  {
    reportId: "00O123456789DEF",
  }
);
```

###### zoominfo-salesforce-service-querySalesforce

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-querySalesforce",
  {
    soqlQuery:
      "SELECT Id, Name, Industry, AnnualRevenue FROM Account WHERE IsDeleted = false AND AnnualRevenue > 1000000 LIMIT 100",
  }
);
```

###### zoominfo-salesforce-service-querySalesforceWithFreeText

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-querySalesforceWithFreeText",
  {
    plainTextQuestion: "give me 10 random customers",
  }
);
```

###### zoominfo-salesforce-service-searchSalesforceReports

```typescript
const result = await apiClient.callTool(
  "zoominfo-salesforce-service-searchSalesforceReports",
  {
    term: "quarterly sales",
  }
);
```

## ZoomInfo Search

###### zoominfo-search-service-searchCompanies

```typescript
const result = await apiClient.callTool(
  "zoominfo-search-service-searchCompanies",
  {
    returnTheQuery: false,
    pageNumber: 1,
    resultsPerPage: 25,
    companyIds: [],
    employmentStatus: "current",
    industries: ["software", "telecom"],
    employeeSizeMin: 100,
    employeeSizeMax: 5000,
    primaryIndustry: "software",
    isCertified: "include",
    exactCompanyName: false,
    outputColumns: [
      "id",
      "name",
      "domain",
      "revenue",
      "employeeCount",
      "industry",
    ],
  }
);
```

###### zoominfo-search-service-searchContacts

```typescript
const result = await apiClient.callTool(
  "zoominfo-search-service-searchContacts",
  {
    returnTheQuery: false,
    pageNumber: 1,
    resultsPerPage: 50,
    companyIds: [123456],
    employmentStatus: "current",
    titleSeniority: ["VP_EXECUTIVES", "C_EXECUTIVES"],
    departments: "Marketing",
    hasEmail: "only",
    isCertified: "include",
    outputColumns: [
      "personID",
      "firstName",
      "lastName",
      "email",
      "title",
      "companyName",
    ],
  }
);
```

###### zoominfo-search-service-searchScoops

```typescript
const result = await apiClient.callTool(
  "zoominfo-search-service-searchScoops",
  {
    returnTheQuery: false,
    pageNumber: 1,
    resultsPerPage: 20,
    companyIds: [789012],
    employmentStatus: "current",
    scoopTypes: ["Funding", "New Hire", "Product Launch"],
    scoopStartDate: "2024-01-01",
    scoopEndDate: "2024-12-31",
    isCertified: "include",
    outputColumns: [
      "id",
      "date",
      "description",
      "company.name",
      "types.scoopType",
    ],
  }
);
```
