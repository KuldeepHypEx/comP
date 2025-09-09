output.estimateItems ={
   close: "close-button",//id
   removeItem: "Remove Item ", //id Append number example  tapOn ${output.invoiceItems.removeItem + "1"} (Index starts with 1)
   name: "name-field-", //id  Append number example tapOn tapOn ${output.invoiceItems.name + "0"} (Index starts with 0)
   description: "description-field-", //id  Append number example tapOn tapOn ${output.invoiceItems.description + "0"}
   serviceDate: "date-field-", //id  Append number example tapOn ${output.invoiceItems.serviceDate + "0"}
   quantity: "units-field-", //id Append "0-field-box" example tapOn ${output.invoiceItems.quantity + "0-field-box"}
   rate: "rate-field-", //id Append "0-field-box" example tapOn ${output.invoiceItems.rate + "0-field-box"}
   taxable: "taxable-field-",//id Append number example tapOn tapOn ${output.invoiceItems.taxable + "0"} (Index starts with 0)
   addItem: "Add Item",
   next: "Continue" , // Text
   search: "invoice-item-search-field-box" //id
}