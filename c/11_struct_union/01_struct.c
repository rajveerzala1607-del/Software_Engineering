#include<stdio.h>
#include<conio.h>

struct player{
	int num;
	int run;
	int wicket;
	char name[20];
};

int main()
{
	struct player s;
	printf("Enter player num : ");
	scanf("%d",&s.num);
	printf("Enter player name : ");
	scanf("%s",&s.name);
	printf("Enter player run : ");
	scanf("%f",&s.run);
	printf("Enter player wicket : ");
	scanf("%f",&s.wicket);
	
	
	
	
	
	printf("\n----player score----");
	printf("\nnum : %d",s.num);
	printf("\nname : %s",s.name);
	printf("\nrun : %d",s.run);
	printf("\nwicket : %d",s.wicket);
	
	
	return 0;
}
