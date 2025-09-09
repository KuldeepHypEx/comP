output.requestInvoice ={
    invoice: {},
    invoices: [],
    invoiceNumber:999,
    invoiceNumbers:[],
    items: [],
    item: {},
    sentInvoice:[],
//  invoiceType: Default value INVOICE_BILLABLE_ITEM
//  tags: array
//  isBillable: Default value false
//  isTaxable: Default value false
//  clearItems: Default value "true" Clears this.items list, otherwise this.items will append previous items
    initializeItem(invoiceType,itemId,categoryId,units,rate,businessId,customerId,projectId,tags,isBillable,isTaxable,clearItems){
      invoiceType = invoiceType || "INVOICE_BILLABLE_ITEM"
      tags = tags || []
      isBillable = isBillable || false
      isTaxable = isTaxable || false
      clearItems = (typeof clearItems !== "undefined") ? clearItems : true
      projectId = projectId || ""

//      console.log("CLEAR ITEMS " + clearItems)
      if(clearItems == "true")
      {this.items = []}

      this.item = {
        clientId: output.requestClientId.getClientId(),
        type: invoiceType,
        itemId: itemId,
        coa: {
            type: "CATEGORY",
            id: categoryId
        },
        amount: units * rate,
        units: units,
        rate: rate,
        businessId: businessId,
        customerId: customerId,
        projectId: projectId,
        tags: tags,
        isBillable: isBillable,
        isTaxable: isTaxable,
        linkedItem: {
        id: null,
        clientId: null,
        childId: null,
        childClientId: null
        }
      }
//     console.log("INVOICE ITEM: " + JSON.stringify(this.item))
     this.items.push(this.item)

    console.log("INVOICE ITEMS: " + JSON.stringify(this.items))
    },
    //subtype: ESTIMATE or INVOICE
    getAllInvoices(subtype)
    {
    subtype = subtype || "INVOICE"
    var response = http.get(output.config.url + "/transactions"
            ,{
               headers: {
                   "Content-Type":"application/json",
                   "Authorization": "Bearer " + output.config.access_token,
                   "qcs-dataset-id":output.config.datasets[0].id},
            })

            var data = json(response.body)

            for(var i = 0; i < data.resources.length; i++) {
                if ("subtype" in data.resources[i] && data.resources[i]["subtype"] ==subtype)
                {
                   this.invoices.push(data.resources[i])
                }
            }
            if(this.invoices.length < 1)
            {
//                console.log("RETRIEVING INVOICES: NO INVOICES")
                return
            }
//            console.log(this.invoiceNumber)
//            console.log("RETRIEVING INVOICES: " + JSON.stringify(this.invoices))
            return this.invoices
    },

    //transType: Default value "INVOICE" (There are also other types)
    //state: Default value "PENDING"
    //subtype: Default value "INVOICE"
    createInvoice(transType,accountId,state,subtype,invoiceNumber)
    {
             transType = transType || "INVOICE"
             state = state || "PENDING"
             subtype = subtype || "INVOICE"
             invoiceNumber = invoiceNumber || output.randomName
             var estimateStatus = subtype === "ESTIMATE" ? state : null

              var amount = 0
              for(var i=0; i < this.items.length; i++)
              {
                 amount += this.items[i]["amount"]
              }
             var bodyObj = {
               accountId: accountId,
               // allocations
               amount: amount,
               businessId: this.item.businessId,
               clientId: output.requestClientId.getClientId(),
               customerId: this.item.customerId,
               estimateStatus: estimateStatus,
               // dueOn (if needed, add a dueOn field here)
               id: null,
               includeBilledItemAttachments: false,
               includeInvoiceAttachments: false,
               invoiceNo: invoiceNumber,
               isBill: false,
               isBillable: false,
               isDeleted: false,
               isExcludedFromF2S: false,
               isExcludedFromReports: false,
               isReviewed: false,
               isSubscription: false,
               matchState: "NOT_MATCHED",
               memo: "",
               payee: "Invoice #" + invoiceNumber,
               paymentMethods: [],
               postedOn: output.utilities.getCurrentDate(),
               projectId: this.item.projectId,
               source: "USER_ENTERED",
               split: {
                 items: this.items
               },
               state: state,
               subtype: subtype,
               type: transType
             }
             console.log("INVOICE PAYLOAD: "  + JSON.stringify(bodyObj))
             var response = http.post(output.config.url + "/transactions"
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                        "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(bodyObj)
                    })
              this.invoice =  json(response.body)
              this.invoices.push(this.invoice)
              this.invoiceNumbers.push(this.invoice.id)
              console.log("CREATED NEW INVOICE: "  + JSON.stringify(this.invoice))
              return JSON.stringify(this.invoice)
    },
    markAsSend(invoiceId,transType,accountId,state,subtype,invoiceNumber)
     {
              transType = transType || "INVOICE"
              state = state || "PENDING"
              subtype = subtype || "INVOICE"
              invoiceNumber = invoiceNumber || output.randomName
              var estimateStatus = subtype === "ESTIMATE" ? state : null

              console.log("INVOICE ITEMS: " + JSON.stringify(this.items))
              var amount = 0
              for(var i=0; i < this.items.length; i++)
              {
                amount += this.items[i]["amount"]
              }

              var response = http.put(output.config.url + "/transactions/"+invoiceId
                     ,{
                         headers: {
                         "Content-Type":"application/json",
                         "Authorization": "Bearer "+ output.config.access_token,
                         "qcs-dataset-id":output.config.datasets[0].id
                         },
                         body: JSON.stringify(
                                 {
                                 "type": transType,
                                 "id": invoiceId,
                                 "sentOn": output.utilities.getCurrentDate(),
                                 "estimateStatus": estimateStatus
                                 })


                     })
               this.sentInvoice=  json(response.body)

              console.log("SENT INVOICE: "  + JSON.stringify(this.sentInvoice))
//              var index =this.invoices.findIndex(item => item.id === this.invoice.id)
//              this.invoices[index] = this.invoice
              return this.sentInvoice
     },
    //subtype: (OPTIONAL) ESTIMATE or INVOICE
    findInvoicesByBusinessId(businessId,subtype)
    {
      subtype= subtype || "INVOICE"
//      console.log("FIND INVOICE BY BUSINESS ID: " + businessId)
      this.getAllInvoices(subtype)
      for (var i = 0; i < this.invoices.length; i++) {
        //  console.log(this.invoices[i].name )
//          console.log("PAYEE: "  + this.invoices[i].payee)
          if (this.invoices[i].businessId===businessId) {
            
            this.invoice = this.invoices[i]
            this.invoiceNumbers.push(this.invoice.id)
//           console.log("FOUND " + subtype + JSON.stringify(this.invoice))
          }
        }

        if(this.invoiceNumbers.length===0){
//        console.log(subtype + " NOT FOUND")
        return null; // Return null if no match is found
        }
        return this.invoiceNumbers

    },
    deleteInvoices()
    {
//      console.log("DELETE INVOICES CALL")
      output.requestTransaction.deleteTransactions(this.invoiceNumbers)
    }
}




