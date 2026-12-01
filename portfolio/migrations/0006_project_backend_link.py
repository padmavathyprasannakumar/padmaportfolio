from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('portfolio', '0005_projectspagecontent'),
    ]

    operations = [
        migrations.AddField(
            model_name='project',
            name='backend_link',
            field=models.URLField(blank=True, help_text='Paste the backend / API / admin URL here (optional).'),
        ),
        migrations.AlterField(
            model_name='project',
            name='live_link',
            field=models.URLField(blank=True, help_text='Paste the live website/frontend URL here.'),
        ),
    ]
