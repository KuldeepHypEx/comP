output.utilities ={
    date:"",
    monthStorage: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    createRandomName() {
        var timestamp = new Date().toISOString().replace(/[-:.]/g,"");
        var random = ("" + Math.random()).substring(2, 8);
        var random_number = timestamp+random;
        return random_number;
    },
    getCurrentDate(){
        var currentDate = new Date();
        currentDate = currentDate.getFullYear() + "-" + ("0"+(currentDate.getMonth()+1)).slice(-2) + "-" + ("0" + currentDate.getDate()).slice(-2)
        return currentDate
    },
    // returns 7/28/2025 or 8/5/2025
    getTodayDayMonthYear() {
        this.date = new Date();
        var month = this.date.getMonth() + 1; // No leading zero
        var day = this.date.getDate();        // No leading zero
        var year = this.date.getFullYear();
        var formattedDate = month + "/" + day + "/" + year;
        return formattedDate;
    },
    getDateMinusYears(years)
    {
//        console.log("GET DATE MINUS YEARS")
        this.date = new Date();

        // Subtract years
        this.date.setFullYear(this.date.getFullYear() - years);

        // Format as YYYY-MM-DD
        this.date = this.date.toISOString().split('T')[0];

       return this.date
    },
    getDateMinusMonths(months) {
        this.date = new Date(); // Get today's date
        this.date.setMonth(this.date.getMonth() - months); // Subtract 3 months

        // Format as YYYY-MM-DD
        this.date= this.date.toISOString().split('T')[0];

        return this.date
    },
    getDateMinusDays(days)
    {
           this.date = new Date(); // Get today's date
           this.date.setDate(this.date.getDate() - days); // Subtract 3 days

            // Format as YYYY-MM-DD
            this.date= this.date.toISOString().split('T')[0];

            return this.date
    },
    getDateMinusYearsAndMonths(years,months) {
        this.date = new Date(); // Get today's date
        this.date.setFullYear(this.date.getFullYear() - years);
        this.date.setMonth(this.date.getMonth() - months); // Subtract 3 months
        // Format as YYYY-MM-DD
        this.date= this.date.toISOString().split('T')[0];

        return this.date

    },
//   This function returns date in format: Feb 2005
//   months and years will be subtracted from current date.
//   Used for comparing monthly rows in Profit And Loss Report.
//   months:  is Optional Parameter, you can pass it as ""
//   years:   is Optional Parameter, you can pass it as ""
    formatDateToShortMonthYear(months,years){
         months=months||0
         years=years||0
         if ((months != 0 && years != 0) || (months === 0 && years === 0))
         {
           this.getDateMinusYearsAndMonths(years,months)
         }
         else if (months != 0)
         {
           this.getDateMinusMonths(months)
         }
         else if (years != 0)
         {
           this.getDateMinusYears(years)
         }
         else
         {
//           console.log("ERROR \n")
         }

         var dateObject = new Date(this.date);
         this.date = `${this.monthStorage[dateObject.getMonth()]} ${dateObject.getFullYear()}`;
//         console.log(this.date)
         return this.date
    },
    getCurrentShortMonthYear() {
        var currentDate = new Date();
        var month = this.monthStorage[currentDate.getMonth()];
        var year = currentDate.getFullYear();

        return month + " " + year
    },

    getRandomNumber(largest, smallest) {
        var randomNum = Math.floor(Math.random() * largest) + smallest;
        return randomNum;
    },
    sleep(ms) {
      var end = Date.now() + ms;
      while (Date.now() < end) {}
    },

}


function getRandomName() {
    var timestamp = new Date().toISOString().replace(/[-:.]/g,"");
    var random = ("" + Math.random()).substring(2, 8);
    var random_number = timestamp+random;
    return random_number;
}

function getCurrentMonth() {
    const month = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const date = new Date();
    var currentMonth = month[date.getMonth()];
    return currentMonth;
}


output.randomName = getRandomName();
output.tempRandomName = getRandomName();
output.currentMonth = getCurrentMonth();
output.currentYear = new Date().getFullYear();

/* range of Number is 1.0 to 101.9 */
output.randomNumber = Math.floor(Math.random() * (1010)) / 10 + 1;
/* Object for holding temp variables for any test case that requires storing values */
output.temp = {
    tempVar1: '',
    tempVar2: '',
    tempVar3: '',
    tempVar4: '',
    tempVar5: '',
    tempVar6: '',
}

