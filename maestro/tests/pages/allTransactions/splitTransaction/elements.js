output.splitTransaction = {
  title: "Split Transaction", //text
  totalAmount: "total-amount-field",
  leftToSplit: "lts-amount-label",
  removeSplit: "Remove split ", //append split # to remove it: Exp: ${output.splitTransaction.removeSplit + "1"} default start index 1
  splitAmount: "amount-field-", //append split # to add amount: EXP: ${output.splitTransaction.splitAmount + "0"} default start index 0
  primaryUsage: "primary-usage-",//append split # to select primary usage: EXP: ${output.splitTransaction.primaryUsage + "0"} default start index 0
  category: "coa-field-",//append split # to select category: EXP: ${output.splitTransaction.category + "0"} default start index 0
  tags: "tags-field-",//append split # to select tags: EXP: ${output.splitTransaction.tags + "0"} default start index 0
  clientsProjects: "client-project-",//append split # to select Client and Project: EXP: ${output.splitTransaction.clientProjects + "0"} default start index 0
  addSplit: "add-split-btn",//id
  submit: "splits-form-submit",
  leftToSplitBtn: "add-lts-btn",
}