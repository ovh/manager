export const MAX_TICKETS_TO_DISPLAY = 2;

export const SUPPORT_URLS = {
  allTickets:
    'https://help.ovhcloud.com/csm?id=csm_cases_requests&spa=1&table=sn_customerservice_case&filter=active%3Dtrue&p=1&o=sys_updated_on&d=desc&ovhSubsidiary=',
  viewTicket:
    'https://help.ovhcloud.com/csm?id=csm_ticket&table=sn_customerservice_case&number=CS{ticketId}&view=csp&ovhSubsidiary=',
};

export const BETA_MANAGER_FEATURE = 'pnr:beta-manager';

export const DIGITAL_AGENT_URLS: Record<string, string> = {
  EU: 'https://console.eu.ovhcloud.com/#/digital-agent',
  CA: 'https://console.ca.ovhcloud.com/#/digital-agent',
};
