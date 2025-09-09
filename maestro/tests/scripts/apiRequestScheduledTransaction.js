output.requestScheduledTransaction={
transaction: {},
transactions: [],
category: {},
transactionIds: [],
getAllScheduledTransactions()
    {
    var response = http.get(output.config.url + "/scheduled-transactions"
            ,{
               headers: {
                   "Content-Type":"application/json",
                   "Authorization": "Bearer " + output.config.access_token,
                   "qcs-dataset-id":output.config.datasets[0].id},
            })

            var data = json(response.body)
            this.transactions = data.resources
            console.log("RETRIEVING SCHEDULED TRANSACTIONS: " + JSON.stringify(this.transactions))
            return this.transactions
    },
getScheduledTransactionsByPayee(payee)
    {
      this.getAllScheduledTransactions()
      for(var i = 0; i < this.transactions.length; i++)
      {
         console.log("TEST: " + JSON.stringify(this.transactions[i]["transaction"]))
      }
      var match = this.transactions.find(item => item["transaction"].payee === payee);
        if (match) {
          this.transaction = match; // Store as object
          this.transactionIds.push(this.transaction.id)
          console.log(JSON.stringify(this.transactionIds))
          return JSON.stringify(this.transaction); // Return as string if needed

        } else {
          console.log("No match found.");
          return null;
        }
    },
createScheduledTransaction(payee,accountId,amount,businessId,isBill)
    {
     var response = http.post(output.config.url + "/scheduled-transactions"
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token,
                "qcs-dataset-id":output.config.datasets[0].id
                },
                body: JSON.stringify(
                        {
                            "clientId": output.requestClientId.getClientId(),
                            "autoAdjustAmount": "NONE",
                            "autoAdjustDueOn": false,
                            "dueOn": output.utilities.getCurrentDate(),
                            "recurrence":{
                            "byMonthDay": [1],
                            "frequency": "MONTHLY",
                            "interval": 1
                            },
                            transaction:{
                             "accountId": accountId,
                             "amount": amount,
                             "businessId": businessId,
                             "coa": {
                              "id": this.category.id,
                              "type": this.category["type"]
                             },
                             "isBill": isBill,
                             "matchState": "NOT_MATCHED",
                             "payee": payee,
                             "postedOn": output.utilities.getCurrentDate(),
                             "source": "USER_ENTERED",
                             "state": "PENDING",
                             "type": "CASH_FLOW"
                           },
                           "type": "UNKNOWN"

                        })

            })
       this.transaction =  json(response.body)
       this.transactions.push(this.transaction)
       console.log("CREATED NEW SCHEDULED TRANSACTION: "  + JSON.stringify(this.transaction))
       return this.transaction
    },
 deleteScheduledTransactions() // clientId is optional parameter
    {

            console.log("DELETE " + JSON.stringify(this.transactionIds))

            if (this.transactionIds === undefined || this.transactionIds.length === 0)
            {

            while(this.transactions.length > 0 ) {
               var response = http.delete(output.config.url + "/scheduled-transactions/" + this.transactions[0].id
                ,{
                    headers: {
                            "Content-Type":"application/json",
                            "Authorization": "Bearer "+ output.config.access_token,
                           "qcs-dataset-id":output.config.datasets[0].id}
                })
               console.log("DELETED SCHEDULED TRANSACTION: " + this.transactions[0].id);
                var data = json(response.body)
                console.log(JSON.stringify(data))
                this.transactions.shift()
                }
              }
              else
              {
                for(var i = 0; i < this.transactionIds.length; i++)
                {
                    var response = http.delete(output.config.url + "/scheduled-transactions/" + this.transactionIds[i]
                        ,{
                            headers: {
                                    "Content-Type":"application/json",
                                    "Authorization": "Bearer "+ output.config.access_token,
                                    "qcs-dataset-id":output.config.datasets[0].id
                                    }
                        })

                    var data = json(response.body)
                    console.log("DELETED SCHEDULED TRANSACTIONS: " + JSON.stringify(data))
                }
            }
    }

}