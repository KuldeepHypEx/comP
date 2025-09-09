output.requestCategory ={
category: {},
categories: [],
taxFields: {},
taxForms: [],
taxLineItems: [],
taxGroups: {},
setTaxField(key,value)
{
this.taxFields[key] =value
},
taxGroupCategoryNames :[], //'BUSINESS','BUSINESS_S_CORP','FARMING','RENTAL_PROPERTY','PARTNERSHIP','PERSONAL'
//categoryType: INCOME/EXPENSE
//usageType: BUSINESS/PERSONAL
//parentId: default value is 0  NO SUBCATEGORY SELECTED
//taxId: default value  is ""
//taxFields: default value {}
createCategory(categoryType,name,usageType,parentId, taxId)
{
     parentId = parentId || 0
     taxId = taxId  || ""
    //         taxFields = taxFields || {}
//  console.log("CATEGORY TYPE " + categoryType)
//  console.log("NAME " + name )
//  console.log("USAGE TYPE: " + usageType)
//
//  console.log("TYPE " + typeof this.taxFields )
//  console.log("VALUE " + this.taxFields)
     var response = http.post(output.config.url + "/categories"
            ,{
                headers: {
            "Content-Type":"application/json",
            "Authorization": "Bearer "+ output.config.access_token,
           "qcs-dataset-id":output.config.datasets[0].id
            },
            body: JSON.stringify(
                 {
                        "clientId": output.requestClientId.getClientId(),
                        "parentId": parentId,
                        "categoryType": categoryType,
                        "name": name,
                        "usageType": usageType,
                        "txfIds": this.taxFields,
                        "txfId": taxId
                    }

            )
        }
        )
        var data=  json(response.body)
        this.category = data.resource
        this.categories.push(this.category)
        console.log("CREATED NEW CATEGORY: "  + JSON.stringify(this.category))

//        console.log(JSON.stringify(this.categories))
        return this.category
},
//categoryType: INCOME/EXPENSE
//usageType: BUSINESS/PERSONAL
//parentId: default value is 0  NO SUBCATEGORY SELECTED
//excludeReport/excludeBudge: default values false
updateCategory(id,categoryType,name,usageType,parentId,excludeReport,excludeBudge)
            {
            parentId = parentId || 0
            excludeBudge = excludeBudge || false
            excludeReport = excludeReport || false
            parentId = parentId || 0
             var response = http.put(output.config.url + "/categories/" +id
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                            {
                                "id": id,
                                "clientId": output.requestClientId.getClientId(),
                                "parentId": parentId,
                                "categoryType": categoryType,
                                "name": name,
                                "usageType": usageType,
                                "isExcludedFromBudgets": excludeBudge,
                                "isExcludedFromReports": excludeReport
                            }
                        )
                    }
                    )
                    this.category = json(response.body)
//                            console.log("UPDATED CATEGORY: "  + JSON.stringify(this.category))
            },
deleteCategory(id)
            {
            id = id || ""
//                    console.log("DELETE CATEGORY ID: " + id)
            if(id!="")
             {
             var response = http.put(output.config.url + "/categories/delete-and-reassign/" +id
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                            {
                                "id": "0",
                                "type": "UNCATEGORIZED"
                            }
                        )
                    }
                    )
                    this.category = json(response.body)
//                           console.log("DELETE CATEGORY "  + JSON.stringify(this.category))
             }
             else
             {
              while (this.categories.length > 0 ) {
//                       console.log("IDS " + this.categories[0].id)
               var response = http.put(output.config.url + "/categories/delete-and-reassign/" + this.categories[0].id
               ,{
                   headers: {
                   "Content-Type":"application/json",
                   "Authorization": "Bearer "+ output.config.access_token,
                  "qcs-dataset-id":output.config.datasets[0].id
                   },
                   body: JSON.stringify(
                       {
                        "id": "0",
                        "type": "UNCATEGORIZED"
                       }
                   )
               }
               )
               this.category = json(response.body)
//                       console.log(JSON.stringify(data))
               this.categories.shift()
               }
             }
            },
getAllCategories()
    {
       var response = http.get(output.config.url + "/categories/"
        ,{
           headers: {
                     "Content-Type":"application/json",
                     "Authorization": "Bearer "+ output.config.access_token,
                     "qcs-dataset-id":output.config.datasets[0].id}
                     })

        var data = json(response.body)

       this.categories = data.resources
//              console.log("RETRIEVING CATEGORIES: " + JSON.stringify(this.categories))
       return this.categories
   },
findCategoryByName(name)
{

 try
 {
     if (this.categories.length == 0)
      {
       this.getAllCategories()
      }
      var filtered = this.categories.filter(function(item) {
            return item.name === name;
          });
          if (filtered.length === 0) {

//                    throw  new Error("CATEGORY NOT FOUND")
            return null
          }

          this.category = filtered[0]
//                  console.log(this.category)
//                  console.log("FOUND CATEGORY: " + JSON.stringify(this.category))
          return this.category;
        } catch (err)
        {
          console.log(err.toString());
          return null
        }

},
getTaxForms()
{
       var response = http.get(output.config.url + "/categories/tax-forms"
        ,{
           headers: {
                     "Content-Type":"application/json",
                     "Authorization": "Bearer "+ output.config.access_token,
                     "qcs-dataset-id":output.config.datasets[0].id}
                     })

        var data = json(response.body)

       this.taxForms = data.resources
//       console.log("RETRIEVING TAX FORMS: " + JSON.stringify(this.taxForms))
//      for(var i=0; i < 2; i++)
//      {
       console.log("FORMS: " + JSON.stringify(this.taxForms[0]))
//      }
       return this.taxForms

},
getTaxLineItems()
{
       var response = http.get(output.config.url + "/categories/tax-line-items"
        ,{
           headers: {
                     "Content-Type":"application/json",
                     "Authorization": "Bearer "+ output.config.access_token,
                     "qcs-dataset-id":output.config.datasets[0].id}
                     })

        var data = json(response.body)

       this.taxLineItems = data.resources
//       console.log("RETRIEVING TAX LINE ITEMS: " + JSON.stringify(this.taxLineItems))
       return this.taxLineItems

},
//groupTaxLineItemsByFormId(forms, items) {
groupTaxLineItemsByFormId(forms, items){


  var i, id;

  // 1) Group by formId
  for (i = 0; i < items.length; i++) {
    id = items[i].formId;
    if (id == null ) continue;
    if (!this.taxGroups[id]) this.taxGroups[id] = [];
    this.taxGroups[id].push(items[i]);
  }

  // 2) Sort each group by displayOrder (ascending)
  for (id in this.taxGroups) {
    if (this.taxGroups.hasOwnProperty(id)) {
      this.taxGroups[id].sort(function (a, b) {
        var da = a.displayOrder | 0;
        var db = b.displayOrder | 0;
        return da - db;
      });
    }
  }

 // Loop through each key and its array of items
 for (var formId in this.taxGroups) {
   var items = this.taxGroups[formId];
   console.log("FormId:" + JSON.stringify(formId) +"Number of items: " + items.length);
 }
},
initializeTaxGroups(name)
{
   this.taxGroupCategoryNames.push(name)
},
generateCategoriesByTaxGroups() {
    this.getTaxLineItems();  // fetch latest tax line items
    var usageType;
    var taxPayload;
    var taxId=''
    for (var itemIndex = 0; itemIndex < this.taxLineItems.length; itemIndex++) {
        var taxItem = this.taxLineItems[itemIndex];
        taxId='';
        this.taxFields={}
        // Loop through each category name in your group
        for (var groupIndex = 0; groupIndex < this.taxGroupCategoryNames.length; groupIndex++) {
            var categoryName = this.taxGroupCategoryNames[groupIndex];


            if (categoryName === 'PERSONAL') {
                // For personal, taxFields is a string
                taxId= taxItem.id;  // e.g., "USA_258"
                usageType = "PERSONAL";
            } else {
                // For business, taxFields is an object mapping category name -> tax id
                this.setTaxField(categoryName, taxItem.id)
                usageType = "BUSINESS";
            }

            // Set taxFields for this iteration

//            console.log(`CATEGORY NAME: ${categoryName}`);
//            console.log(`ITEM: ${JSON.stringify(taxItem)}`);
//            console.log(`TAX FIELDS: ${JSON.stringify(this.taxFields)}`);


        }
        // Create the category
        this.createCategory(
            "EXPENSE",
            `YAA-${itemIndex}-${output.randomName}`,
            usageType,
            0,
            taxId
        )
    }
}


}