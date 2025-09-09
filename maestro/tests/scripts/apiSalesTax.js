output.requestSalesTax={
salesTax:{},
salesTaxes: [],
salesTaxesNames:[],
createSalesTax(name,rate)
    {
         var response = http.post(output.config.url + "/businesses/sales-tax"
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                        "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                                {
                                "clientId": output.requestClientId.getClientId(),
                                "name": name,
                                "rate": rate
                                })


                    })
              var data =  json(response.body)
              this.salesTax = data.resource
              console.log("CREATED NEW SALES TAX: "  + JSON.stringify(this.salesTax))
              this.salesTaxes.push(this.salesTax)
              this.salesTaxesNames.push(name)
              return this.salesTax
    },
getAllSalesTaxes()
    {
         this.salesTaxes = []
         var response = http.get(output.config.url + "/businesses/sales-tax"
                ,{
                   headers: {
                       "Content-Type":"application/json",
                       "Authorization": "Bearer " + output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id},
                })

                var data = json(response.body)
                this.salesTaxes = data.resources
                console.log("RETRIEVING SALES TAXES: " + JSON.stringify(this.salesTaxes))
                return this.salesTaxes
    },
findSalesTaxByName(name)
{

        this.getAllSalesTaxes()

        var match = this.salesTaxes.find(item => item["name"] === name);
          if (match) {
            this.salesTax = match; // Store as object
            this.salesTaxes.push(this.salesTax)
            console.log("FOUND SalesTax: " + JSON.stringify(this.salesTaxes))
            this.salesTaxesNames.push(name)
            return JSON.stringify(this.salesTax); // Return as string if needed

          } else {
            console.log("No match found.");
            return null;
          }
},
deleteSaleTaxesByNames()
    {
//      console.log("DELETE SALES TAXES BY NAME: "  + this.salesTaxesNames)
      if(this.salesTaxes.length===0)
      {
        this.getAllSalesTaxes()
      }
       while(this.salesTaxesNames.length > 0) {
            var foundItem = this.salesTaxes.find(item => item.name === this.salesTaxesNames[0]);
            if (foundItem !== undefined)
            {
                 var response = http.delete(output.config.url + "/businesses/sales-tax/" + foundItem.id
                  ,{
                      headers: {
                              "Content-Type":"application/json",
                              "Authorization": "Bearer "+ output.config.access_token,
                             "qcs-dataset-id":output.config.datasets[0].id}
                  })

                             console.log("DELETED SALES TAX:" + foundItem.id);
                    var data = json(response.body)
                              console.log(JSON.stringify(data))

             }
              this.salesTaxesNames.shift()
            }
        }
}