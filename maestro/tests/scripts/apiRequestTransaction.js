output.requestTransaction = {
    transaction: {},
    transactions: [],
    tags: [],
    taxGroupNames: [],
    getAllTransactions()
    {
         this.transactions = []
         var response = http.get(output.config.url + "/transactions"
                ,{
                   headers: {
                       "Content-Type":"application/json",
                       "Authorization": "Bearer " + output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id},
                })

                var data = json(response.body)
                this.transactions = data.resources
//                console.log("RETRIEVING TRANSACTIONS: " + JSON.stringify(this.transactions))
                return this.transactions
    },
    // I only included required params
    //transType: "CASH_FLOW" (There are also other types)
    //accountId: Account Id can be retrieved by calling apiRequestAccount.js
    //transState: "CLEARED", default value "PENDING" (Optional parameter)
    //category: type dictionary {type:"UNCATEGORIZED",id:0} (Optional parameter)
    //billable:  boolean true or false (Optional parameter)
    //customerId: (Client's id Optional parameter)
    //postedOn: Optional, Day of the transaction format "yyyy-mm-dd", default value today
    createTransaction(transType,accountId,payeeName,amount,transState,category,billable,customerId, businessId,tags, postedOn)
    {
             transState = transState || "PENDING"
             category = category || {type:"UNCATEGORIZED",id:0}
             billable = billable || false
             customerId = customerId || ""
             businessId = businessId || ""
             tags = tags || []
             var today = new Date()
             postedOn = postedOn || output.utilities.getCurrentDate()
             var response = http.post(output.config.url + "/transactions"
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                        "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                                {
                                "type": transType,
                                "id": null,
                                "accountId": accountId,
                                "businessId": businessId,
                                "customerId": customerId,
                                "clientId": output.requestClientId.getClientId(),
                                "postedOn": output.utilities.getCurrentDate(),
                                "payee": payeeName,
                                "postedOn": postedOn,
                                "state": transState,
                                "coa": {
                                    "type": category["type"],
                                    "id": category["id"]
                                },
                                "amount": amount,
                                "tags": tags,
                                "isBillable": billable,
                                "attachments": [],
                                "split": null,
                                "source": "USER_ENTERED",
                                "matchState": "NOT_MATCHED",
                                "check": {
                                			"number": "",
                                			"memo": ""
                                		}
                                })


                    })
              this.transaction =  json(response.body)
//              console.log("CREATED NEW TRANSACTION: "  + JSON.stringify(this.transaction))
              this.transactions.push(this.transaction)
              return this.transaction
    },
    getTransactionByPayee(payee)
    {
      this.getAllTransactions()

      var match = this.transactions.find(item => item.payee === payee);
        if (match) {
          this.transaction = match; // Store as object
          return JSON.stringify(this.transaction); // Return as string if needed
        } else {
          console.log("No match found.");
          return null;
        }
    },
    //transactionIds:  list<str> ["344945","439393"] (OPTIONAL PARAM)
    deleteTransactions(transactionIds)
    {
        //  if (this.transactions.length===0 && transactionIds.length===0)
        //  {return}
//          console.log("DELETE TRANSACTIONS")
//          console.log("TRANS: " + transactionIds)
            
            // transactionIds = transactionIds || undefined
            if (transactionIds === null || transactionIds === undefined || this.transactions.length===0)
            {
            this.getAllTransactions()
            this.transactions= this.transactions.filter(item=>item.businessId === output.requestBusiness.business.id)
//            console.log(JSON.stringify(this.transactions))
            while(this.transactions.length > 0) {
                   var response = http.delete(output.config.url + "/transactions/" + this.transactions[0].id
                    ,{
                        headers: {
                                "Content-Type":"application/json",
                                "Authorization": "Bearer "+ output.config.access_token,
                               "qcs-dataset-id":output.config.datasets[0].id}
                    })

//                      console.log("DELETED TRANSACTION:" + this.transactions[0].id);
                      var data = json(response.body)
//                      console.log(JSON.stringify(data))
                      this.transactions.shift()
                    }
              }
              else
              {
                for(var i = 0; i < transactionIds.length; i++)
                {
                var response = http.delete(output.config.url + "/transactions/" + transactionIds[i]
                       ,{
                          headers: {
                                  "Content-Type":"application/json",
                                  "Authorization": "Bearer "+ output.config.access_token,
                                 "qcs-dataset-id":output.config.datasets[0].id
                                  }
                       })
                 this.transactions = this.transactions.filter(item => item.id !== transactionIds[i]);
                 var data = json(response.body)
//                 console.log("DELETED TRANSACTION: " + JSON.stringify(data))
                 }
              }
             this.getAllTransactions()
    },
    initializeTaxGroups(name)
    {
     this.taxGroupNames.push(name)
    },
    generateTransactionsByTaxGroups(transType,accountId,payeeName,amount,isIncome,transState,billable,customerId, businessId,tags, postedOn)
    {
         for(var name=0; name < this.taxGroupNames.length; name++)
         {
           output.requestCategory.initializeTaxGroups(this.taxGroupNames[name])
         }
         output.requestCategory.generateCategoriesByTaxGroups(isIncome)
//         output.requestCategory.getAllCategories()

         console.log("LENGTH:  " + output.requestCategory.categories.length)
         for(var category=0; category < output.requestCategory.categories.length; category++)
         {
          output.utilities.sleep(1000)
          output.requestTransaction.createTransaction(transType,accountId,payeeName + "- "+category + "-"+ output.randomName,amount,transState,{type:"CATEGORY",id:output.requestCategory.categories[category].id},billable,customerId,businessId)
         }
    }
}